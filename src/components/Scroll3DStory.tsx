import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadCachedGLTF } from '../lib/glbCache';

interface LoadedRig {
  root: THREE.Object3D;
  mixer: THREE.AnimationMixer;
  actions: Record<string, THREE.AnimationAction>;
  currentAction: string;
}

interface DeviceProfile {
  pixelRatio: number;
  maxAnisotropy: number;
  reducedMotion: boolean;
  isLowMemory: boolean;
}

function detectDeviceProfile(): DeviceProfile {
  if (typeof window === 'undefined') {
    return {
      pixelRatio: 1.5,
      maxAnisotropy: 4,
      reducedMotion: false,
      isLowMemory: false,
    };
  }

  const nav = navigator as Navigator & { deviceMemory?: number };
  const memory = nav.deviceMemory || 4;
  const cores = nav.hardwareConcurrency || 4;
  const isLowMemory = memory <= 2 || cores <= 2;
  const dpr = window.devicePixelRatio || 1;
  // Crisp Retina / HDPI up to 2x on standard devices (1.5x on <=2GB devices); avoids unnecessary 3x-4x GPU overdraw
  const pixelRatio = Math.min(dpr, isLowMemory ? 1.5 : 2);
  const reducedMotion = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  return {
    pixelRatio,
    maxAnisotropy: isLowMemory ? 2 : 8,
    reducedMotion,
    isLowMemory,
  };
}

function normalizeClipKey(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function playClip(rig: LoadedRig | null, preferredNames: string[]) {
  if (!rig) return;
  const available = Object.keys(rig.actions);
  if (available.length === 0) return;

  let targetName = available[0];
  for (const name of preferredNames) {
    const exact = available.find((k) => k.toLowerCase() === name.toLowerCase());
    if (exact) {
      targetName = exact;
      break;
    }
    const normTarget = normalizeClipKey(name);
    const fuzzy = available.find((k) => normalizeClipKey(k).includes(normTarget));
    if (fuzzy) {
      targetName = fuzzy;
      break;
    }
  }

  if (rig.currentAction === targetName) return;
  const next = rig.actions[targetName];
  const prev = rig.currentAction ? rig.actions[rig.currentAction] : null;

  Object.values(rig.actions).forEach((action) => {
    if (action !== prev && action !== next) {
      action.stop();
    }
  });

  next.enabled = true;
  next.setEffectiveTimeScale(1);
  next.setEffectiveWeight(1);
  next.setLoop(THREE.LoopRepeat, Infinity);
  next.reset().play();
  if (prev && prev !== next) {
    next.crossFadeFrom(prev, 0.35, true);
  }
  rig.currentAction = targetName;
}

/**
 * Preserves full PBR materials (normalMap, roughnessMap, metalnessMap, diffuse)
 * while enabling sharp anisotropic texture filtering and subtle tint variations cleanly.
 */
function enhanceModelMaterials(
  root: THREE.Object3D,
  anisotropy: number,
  hueShift?: number
) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.frustumCulled = false;

    const enhance = (mat: THREE.Material): THREE.Material => {
      const cloned = mat.clone() as THREE.MeshStandardMaterial;
      if (hueShift && cloned.color) {
        cloned.color.offsetHSL(hueShift, 0.2, 0.06);
      }
      [cloned.map, cloned.normalMap, cloned.roughnessMap, cloned.metalnessMap].forEach((tex) => {
        if (tex) {
          tex.anisotropy = anisotropy;
        }
      });
      return cloned;
    };

    if (Array.isArray(mesh.material)) {
      mesh.material = mesh.material.map(enhance);
    } else if (mesh.material) {
      mesh.material = enhance(mesh.material);
    }
  });
}

function buildRigFromClone(
  sourceScene: THREE.Object3D,
  animations: THREE.AnimationClip[],
  pos: [number, number, number],
  rotY: number,
  scale: number,
  anisotropy: number,
  hueShift?: number
): LoadedRig {
  const cloned = SkeletonUtils.clone(sourceScene);
  enhanceModelMaterials(cloned, anisotropy, hueShift);
  cloned.position.set(...pos);
  cloned.rotation.y = rotY;
  cloned.scale.setScalar(scale);

  const mixer = new THREE.AnimationMixer(cloned);
  const actions: Record<string, THREE.AnimationAction> = {};
  animations.forEach((clip) => {
    actions[clip.name] = mixer.clipAction(clip);
  });

  return { root: cloned, mixer, actions, currentAction: '' };
}

function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (mesh.geometry) mesh.geometry.dispose();
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    mats.forEach((m) => {
      if (!m) return;
      const std = m as THREE.MeshStandardMaterial;
      [std.map, std.normalMap, std.roughnessMap, std.metalnessMap, std.aoMap, std.emissiveMap].forEach(
        (tex) => {
          if (tex) tex.dispose();
        }
      );
      m.dispose();
    });
  });
}

function computeResponsiveCameraParams(width: number, height: number) {
  const aspect = Math.max(0.42, width / Math.max(height, 1));
  const isPortrait = aspect < 0.85;
  const fov = isPortrait ? 42 : 40;
  // Pull back cleanly on portrait phones while keeping characters large, centered, and clear of top text & bottom dock
  const baseZ = isPortrait ? Math.min(8.4, 6.45 + (0.85 - aspect) * 3.8) : 6.35;
  const lookAtY = isPortrait ? 1.22 : 1.38;
  const camY = isPortrait ? 1.95 : 1.9;
  return { aspect, isPortrait, fov, baseZ, lookAtY, camY };
}

export const Scroll3DStory: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const lastChapterRef = useRef(0);
  const lastTextVisibleRef = useRef(true);

  const [chapterIdx, setChapterIdx] = useState(0);
  const [textVisible, setTextVisible] = useState(true);
  const [loadedModels, setLoadedModels] = useState(0);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const totalModels = 5;

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      if (scrollable <= 0) return;
      const raw = -rect.top / scrollable;
      const p = Math.max(0, Math.min(1, raw));
      targetProgressRef.current = p;

      const inTransition =
        (p > 0.21 && p < 0.27) ||
        (p > 0.51 && p < 0.57) ||
        (p > 0.77 && p < 0.83);
      const nextTextVisible = !inTransition;
      if (lastTextVisibleRef.current !== nextTextVisible) {
        lastTextVisibleRef.current = nextTextVisible;
        setTextVisible(nextTextVisible);
      }

      let nextChapter = 3;
      if (p < 0.25) nextChapter = 0;
      else if (p < 0.55) nextChapter = 1;
      else if (p < 0.80) nextChapter = 2;

      if (lastChapterRef.current !== nextChapter) {
        lastChapterRef.current = nextChapter;
        setChapterIdx(nextChapter);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const profile = detectDeviceProfile();
    let width = mount.clientWidth || window.innerWidth;
    let height = mount.clientHeight || window.innerHeight;
    let camParams = computeResponsiveCameraParams(width, height);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);

    const camera = new THREE.PerspectiveCamera(camParams.fov, camParams.aspect, 0.2, 45);
    camera.position.set(0, camParams.camY, camParams.baseZ);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const anisotropy = Math.min(profile.maxAnisotropy, renderer.capabilities.getMaxAnisotropy() || 1);
    renderer.setPixelRatio(profile.pixelRatio);
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    mount.appendChild(renderer.domElement);

    // Bright White Studio Lighting with Warm Gold Fill (matches golden shield circle)
    scene.add(new THREE.HemisphereLight(0xffffff, 0xe7dcc9, 1.45));
    const keyLight = new THREE.DirectionalLight(0xfff8eb, 1.55);
    keyLight.position.set(4, 7, 6);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xd5b98c, 0.8);
    fillLight.position.set(-5, 4, 3);
    scene.add(fillLight);

    // Warm Pedestal Floor
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(4.8, 64),
      new THREE.MeshStandardMaterial({ color: 0xf6efe2, roughness: 0.95 })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Original Golden 3D Legal Shield Ring
    const shieldMat = new THREE.MeshStandardMaterial({
      color: 0xd5b98c,
      emissive: 0xb45309,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0,
      roughness: 0.2,
      metalness: 0.8,
    });
    const shieldRing = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.06, 18, 64), shieldMat);
    shieldRing.position.set(0, camParams.isPortrait ? 1.12 : 0.94, 0.9);
    scene.add(shieldRing);

    const rigs: {
      father: LoadedRig | null;
      agent1: LoadedRig | null;
      agent2: LoadedRig | null;
      advocate: LoadedRig | null;
      wife: LoadedRig | null;
      son: LoadedRig | null;
    } = {
      father: null,
      agent1: null,
      agent2: null,
      advocate: null,
      wife: null,
      son: null,
    };

    let disposed = false;

    const loadProgressively = async () => {
      const nextPaintFrame = () =>
        new Promise<void>((resolve) => {
          requestAnimationFrame(() => setTimeout(resolve, 16));
        });

      const warmCompile = () => {
        if (!disposed) {
          try {
            renderer.compile(scene, camera);
          } catch {
            // ignore compile errors on older contexts
          }
        }
      };

      // 1. Borrower (Father)
      try {
        const gltf = await loadCachedGLTF('/models/father_male/The_Airline_Pilot.glb');
        if (disposed) return;
        const father = buildRigFromClone(gltf.scene, gltf.animations, [0, 0, 0], 0, 1.02, anisotropy);
        playClip(father, ['Block (unarmed)', 'Side dodge left', 'Talk with gestures', 'Idle']);
        rigs.father = father;
        scene.add(father.root);
        warmCompile();
      } catch {
        // continue
      }
      if (disposed) return;
      setLoadedModels(1);
      await nextPaintFrame();

      // 2. Both Recovery Agents preserved at full quality across all devices (compact triangular spacing on phones)
      try {
        const gltf = await loadCachedGLTF('/models/agent/The_Bodyguard.glb');
        if (disposed) return;
        const agentSpread = camParams.isPortrait ? 0.88 : 1.3;
        const agentZ = camParams.isPortrait ? 0.2 : 0.35;
        const agent1 = buildRigFromClone(
          gltf.scene,
          gltf.animations,
          [-agentSpread, 0, agentZ],
          0.72,
          1.0,
          anisotropy
        );
        playClip(agent1, ['Phone call', 'Talk with gestures', 'Idle']);
        rigs.agent1 = agent1;
        scene.add(agent1.root);

        const agent2 = buildRigFromClone(
          gltf.scene,
          gltf.animations,
          [agentSpread, 0, agentZ],
          -0.72,
          1.0,
          anisotropy,
          0.55
        );
        playClip(agent2, ['Talk with gestures', 'Phone call', 'Idle']);
        rigs.agent2 = agent2;
        scene.add(agent2.root);
        warmCompile();
      } catch {
        // continue
      }
      if (disposed) return;
      setLoadedModels(2);
      await nextPaintFrame();

      // 3. LoanMukti Advocate
      try {
        const gltf = await loadCachedGLTF('/models/advocate/The_Corporate_High-Flier.glb');
        if (disposed) return;
        const adv = buildRigFromClone(gltf.scene, gltf.animations, [0, 0, 5.8], Math.PI, 1.0, anisotropy);
        playClip(adv, ['Talk with gestures', 'Idle']);
        adv.root.visible = false;
        rigs.advocate = adv;
        scene.add(adv.root);
        warmCompile();
      } catch {
        // continue
      }
      if (disposed) return;
      setLoadedModels(3);
      await nextPaintFrame();

      // 4. Wife
      try {
        const gltf = await loadCachedGLTF('/models/wife/The_Female_Executive.glb');
        if (disposed) return;
        const wife = buildRigFromClone(gltf.scene, gltf.animations, [5.8, 0, 0.1], -0.3, 0.96, anisotropy);
        playClip(wife, ['Idle', 'Talk with gestures']);
        wife.root.visible = false;
        rigs.wife = wife;
        scene.add(wife.root);
      } catch {
        // continue
      }
      if (disposed) return;
      setLoadedModels(4);
      await nextPaintFrame();

      // 5. Son
      try {
        const gltf = await loadCachedGLTF('/models/borrower/The_Resort_Guest.glb');
        if (disposed) return;
        const son = buildRigFromClone(gltf.scene, gltf.animations, [-6.0, 0, 0.45], 0.35, 0.62, anisotropy);
        playClip(son, ['Idle']);
        son.root.visible = false;
        rigs.son = son;
        scene.add(son.root);
        warmCompile();
      } catch {
        // continue
      }
      if (disposed) return;
      setLoadedModels(5);
    };

    void loadProgressively();

    const clock = new THREE.Clock();
    let animId = 0;
    let isVisible = true;

    const animate = () => {
      if (!isVisible || disposed) return;
      animId = requestAnimationFrame(animate);

      const dt = Math.min(Math.max(clock.getDelta(), 0.001), 0.05);
      const t = clock.elapsedTime;

      // Frame-rate-independent exponential smoothing (silky smooth across 60Hz / 120Hz ProMotion)
      const smoothFactor = profile.reducedMotion ? 1 : 1 - Math.exp(-9.5 * dt);
      currentProgressRef.current = THREE.MathUtils.lerp(
        currentProgressRef.current,
        targetProgressRef.current,
        smoothFactor
      );
      const p = currentProgressRef.current;

      const shieldPhase = Math.max(0, Math.min(1, (p - 0.18) / 0.26));
      const advocateExit = Math.max(0, Math.min(1, (p - 0.55) / 0.2));
      const familyPhase = Math.max(0, Math.min(1, (p - 0.72) / 0.24));

      // Borrower
      if (rigs.father) {
        rigs.father.mixer.update(dt);
        if (p < 0.22) playClip(rigs.father, ['Block (unarmed)', 'Side dodge left']);
        else if (p < 0.52) playClip(rigs.father, ['Talk with gestures', 'Idle']);
        else if (p < 0.78) playClip(rigs.father, ['Handshake', 'Talk with gestures']);
        else playClip(rigs.father, ['Jump', 'Idle']);
      }

      // Recovery Agents
      const agentsActive = shieldPhase < 0.96;
      const baseAgentX = camParams.isPortrait ? 0.88 : 1.3;
      const baseAgentZ = camParams.isPortrait ? 0.2 : 0.35;
      if (rigs.agent1) {
        rigs.agent1.root.visible = agentsActive;
        if (agentsActive) {
          rigs.agent1.mixer.update(dt);
          rigs.agent1.root.position.set(-baseAgentX - shieldPhase * 8.0, 0, baseAgentZ - shieldPhase * 3.0);
          if (shieldPhase > 0.12) playClip(rigs.agent1, ['Walk', 'Idle']);
          else playClip(rigs.agent1, ['Phone call', 'Talk with gestures']);
        }
      }

      if (rigs.agent2) {
        rigs.agent2.root.visible = agentsActive;
        if (agentsActive) {
          rigs.agent2.mixer.update(dt);
          rigs.agent2.root.position.set(baseAgentX + shieldPhase * 8.0, 0, baseAgentZ - shieldPhase * 3.0);
          if (shieldPhase > 0.12) playClip(rigs.agent2, ['Walk', 'Idle']);
          else playClip(rigs.agent2, ['Talk with gestures', 'Phone call']);
        }
      }

      // Advocate
      const advActive = shieldPhase > 0.02 && advocateExit < 0.96;
      if (rigs.advocate) {
        rigs.advocate.root.visible = advActive;
        if (advActive) {
          rigs.advocate.mixer.update(dt);
          const advZ = THREE.MathUtils.lerp(5.8, 1.15, shieldPhase) + advocateExit * 5.0;
          const advX = advocateExit * -3.8;
          rigs.advocate.root.position.set(advX, 0, advZ);
          if (p >= 0.52 && p < 0.78) playClip(rigs.advocate, ['Handshake', 'Talk with gestures']);
          else playClip(rigs.advocate, ['Talk with gestures', 'Idle']);
        }
      }

      // Wife & Son
      const familyActive = familyPhase > 0.01;
      const spreadScale = camParams.isPortrait ? 0.72 : 1.0;
      if (rigs.wife) {
        rigs.wife.root.visible = familyActive;
        if (familyActive) {
          rigs.wife.mixer.update(dt);
          rigs.wife.root.position.x = THREE.MathUtils.lerp(5.8, 0.95 * spreadScale, familyPhase);
          if (familyPhase > 0.1 && familyPhase < 0.85) playClip(rigs.wife, ['Walk', 'Idle']);
          else playClip(rigs.wife, ['Talk with gestures', 'Idle']);
        }
      }

      if (rigs.son) {
        rigs.son.root.visible = familyActive;
        if (familyActive) {
          rigs.son.mixer.update(dt);
          rigs.son.root.position.x = THREE.MathUtils.lerp(-6.0, -0.95 * spreadScale, familyPhase);
          if (familyPhase > 0.78) playClip(rigs.son, ['Jump', 'Idle']);
          else if (familyPhase > 0.08) playClip(rigs.son, ['Slouch walk', 'Idle']);
          else playClip(rigs.son, ['Idle']);
        }
      }

      const ringOpacity = shieldPhase * (1 - familyPhase * 0.85) * 0.9;
      shieldRing.visible = ringOpacity > 0.01;
      if (shieldRing.visible) {
        shieldMat.opacity = ringOpacity;
        shieldRing.position.y = camParams.isPortrait ? 1.12 : 0.94;
        const ringBaseScale = camParams.isPortrait ? 0.58 : 0.62;
        shieldRing.scale.setScalar(ringBaseScale + shieldPhase * (camParams.isPortrait ? 0.45 : 0.36));
        shieldRing.rotation.z = t * 0.9;
      }

      // Smooth responsive parallax camera framed cleanly under top text on phones & desktop
      const parallaxAmp = profile.reducedMotion ? 0 : camParams.isPortrait ? 0.18 : 0.7;
      camera.position.x = Math.sin(p * Math.PI * 1.4) * parallaxAmp;
      camera.position.y = camParams.camY - p * 0.1;
      camera.position.z = camParams.baseZ - Math.sin(p * Math.PI) * 0.4;
      camera.lookAt(0, camParams.lookAtY, 0);

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    const ro = new ResizeObserver(() => {
      if (!mount || disposed) return;
      width = mount.clientWidth || window.innerWidth;
      height = mount.clientHeight || window.innerHeight;
      camParams = computeResponsiveCameraParams(width, height);
      camera.fov = camParams.fov;
      camera.aspect = camParams.aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
    ro.observe(mount);

    const io = new IntersectionObserver(
      ([entry]) => {
        const wasVisible = isVisible;
        isVisible = entry.isIntersecting;
        if (isVisible && !wasVisible && !disposed) {
          clock.getDelta();
          animId = requestAnimationFrame(animate);
        }
      },
      { threshold: 0.02 }
    );
    io.observe(mount);

    return () => {
      disposed = true;
      cancelAnimationFrame(animId);
      ro.disconnect();
      io.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  const chapters = [
    {
      tag: '01 · RECOVERY AGENT HARASSMENT',
      title: 'Recovery Agents Pressuring You',
      desc: 'Recovery agents calling repeatedly & pressuring the stressed borrower.',
    },
    {
      tag: '02 · ENTER LOANMUKTI SHIELD',
      title: 'Advocate Stops Recovery Agents',
      desc: 'Our RBI 2026 Legal Shield rises — recovery agents step back and retreat.',
    },
    {
      tag: '03 · STRUCTURED OTS CLOSURE',
      title: 'Legal Handshake & Official NOC',
      desc: 'Structured bank negotiation ends the harassment and closes your debt cleanly.',
    },
    {
      tag: '04 · HAPPY FAMILY REUNION',
      title: 'Debt-Free With Wife & Son',
      desc: 'Stress gone — celebrating a peaceful fresh start with your family.',
    },
  ];

  const active = chapters[chapterIdx];
  const loadPct = Math.round((loadedModels / totalModels) * 100);

  if (webglUnavailable) {
    return (
      <section ref={containerRef} className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white border-y border-[#e8e8e4]">
        <div className="max-w-5xl mx-auto space-y-6">
          <div>
            <span className="text-[11px] font-mono-num font-bold px-3 py-1 rounded-full bg-[#AADF37] border border-[#141414]">
              LEGAL PROTECTION JOURNEY
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#141414] mt-2">
              How LoanMukti Ends Recovery Harassment
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {chapters.map((ch) => (
              <div key={ch.tag} className="ink-card p-5 space-y-2 bg-[#fafaf9]">
                <span className="text-[10px] font-mono-num font-bold text-[#1f3dff]">{ch.tag}</span>
                <h3 className="font-display text-base font-extrabold text-[#141414]">{ch.title}</h3>
                <p className="text-xs text-[#6b6b66] leading-relaxed">{ch.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={containerRef} className="relative h-[300vh] bg-white border-b border-[#E7DCC9]">
      <div className="sticky top-16 h-[calc(100vh-4rem)] w-full overflow-hidden bg-white">
        {/* Full-Quality Device-Responsive 3D WebGL Parallax Canvas */}
        <div ref={mountRef} className="absolute inset-0 w-full h-full" />

        {/* Subtle non-intrusive loading pill until all characters finish staging */}
        {loadedModels < totalModels && (
          <div
            aria-live="polite"
            className="absolute top-5 right-4 sm:right-6 z-20 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/95 border border-[#141414]/20 shadow-sm text-[11px] font-mono-num font-bold text-[#141414] pointer-events-none"
          >
            <span className="w-2.5 h-2.5 rounded-full border-2 border-[#1f3dff] border-t-transparent animate-spin" />
            <span>Loading 3D · {loadPct}%</span>
          </div>
        )}

        {/* Film-Rule Overlaid Title (compact on mobile so 3D characters never get covered) */}
        <div
          className={`relative z-10 max-w-4xl mx-auto pt-3 sm:pt-7 px-3 sm:px-4 text-center pointer-events-none transition-all duration-300 ${
            textVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-3'
          }`}
        >
          <span className="inline-block text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-[#5B170E] bg-[#F6EFE2]/95 border border-[#D5B98C] px-3 sm:px-4 py-1 sm:py-1.5 rounded-full shadow-sm">
            {active.tag}
          </span>
          <h2 className="text-2xl sm:text-5xl font-bold text-[#110503] mt-2 sm:mt-3 tracking-tight leading-tight">
            {active.title}
          </h2>
          <p className="text-xs sm:text-base text-[#675440] mt-1.5 sm:mt-2 max-w-xl mx-auto bg-white/80 backdrop-blur-sm px-3 py-1 rounded-full">
            {active.desc}
          </p>
        </div>
      </div>
    </section>
  );
};
