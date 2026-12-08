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
    next.crossFadeFrom(prev, 0.3, true);
  }
  rig.currentAction = targetName;
}

/**
 * Converts expensive multi-map PBR MeshStandardMaterials into crisp, ultra-fast
 * MeshLambertMaterials (diffuse map + color only), cutting WebGL fragment shader load by ~80%.
 */
function simplifyMaterialsForPerformance(root: THREE.Object3D, hueShift?: number) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = false;
    mesh.receiveShadow = false;

    const convert = (mat: THREE.Material): THREE.Material => {
      const std = mat as THREE.MeshStandardMaterial;
      const baseColor = std.color ? std.color.clone() : new THREE.Color(0xffffff);
      if (hueShift) {
        baseColor.offsetHSL(hueShift, 0.2, 0.06);
      }
      // Dispose unneeded heavy PBR secondary maps from memory
      [std.normalMap, std.roughnessMap, std.metalnessMap, std.aoMap, std.emissiveMap].forEach((t) => {
        if (t && t !== std.map) t.dispose();
      });
      const lambert = new THREE.MeshLambertMaterial({
        color: baseColor,
        map: std.map || null,
        transparent: std.transparent,
        opacity: std.opacity,
        alphaTest: std.alphaTest,
        side: std.side,
      });
      if (std.map) {
        lambert.map = std.map;
      }
      std.dispose();
      return lambert;
    };

    if (Array.isArray(mesh.material)) {
      mesh.material = mesh.material.map(convert);
    } else if (mesh.material) {
      mesh.material = convert(mesh.material);
    }
  });
}

function buildRigFromClone(
  sourceScene: THREE.Object3D,
  animations: THREE.AnimationClip[],
  pos: [number, number, number],
  rotY: number,
  scale = 1,
  hueShift?: number
): LoadedRig {
  const cloned = SkeletonUtils.clone(sourceScene);
  simplifyMaterialsForPerformance(cloned, hueShift);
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
      const lm = m as THREE.MeshLambertMaterial;
      if (lm.map) lm.map.dispose();
      m.dispose();
    });
  });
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
  const [loadingCount, setLoadingCount] = useState(5);
  const [webglFailed, setWebglFailed] = useState(false);
  const [liteMode, setLiteMode] = useState(false);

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
    if (liteMode) return;
    const mount = mountRef.current;
    if (!mount) return;

    const isLowPowerDevice =
      typeof window !== 'undefined' &&
      (window.innerWidth < 768 || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4));

    const width = mount.clientWidth || window.innerWidth;
    const height = mount.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.2, 40);
    camera.position.set(0, 1.9, 6.35);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isLowPowerDevice,
        alpha: false,
        powerPreference: 'default',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.setPixelRatio(isLowPowerDevice ? 1 : Math.min(window.devicePixelRatio, 1.25));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    mount.appendChild(renderer.domElement);

    // Lightweight 2-light setup for Lambert shading (bright studio look)
    scene.add(new THREE.HemisphereLight(0xffffff, 0xe8dfd0, 1.35));
    const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.15);
    keyLight.position.set(4, 7, 6);
    scene.add(keyLight);

    // Warm Pedestal Floor
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(4.8, 32),
      new THREE.MeshBasicMaterial({ color: 0xf6efe2 })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Golden 3D Legal Shield Ring
    const shieldMat = new THREE.MeshBasicMaterial({
      color: 0x1f3dff,
      transparent: true,
      opacity: 0,
    });
    const shieldRing = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.055, 10, 36), shieldMat);
    shieldRing.position.set(0, 1.15, 0.9);
    scene.add(shieldRing);

    const rigs: {
      father: LoadedRig | null;
      bouncer1: LoadedRig | null;
      bouncer2: LoadedRig | null;
      advocate: LoadedRig | null;
      wife: LoadedRig | null;
      son: LoadedRig | null;
    } = {
      father: null,
      bouncer1: null,
      bouncer2: null,
      advocate: null,
      wife: null,
      son: null,
    };

    let disposed = false;

    const loadSequentially = async () => {
      const yieldFrame = () => new Promise<void>((r) => setTimeout(r, 90));

      // 1. Father
      try {
        const gltf = await loadCachedGLTF('/models/father_male/The_Airline_Pilot.glb');
        if (disposed) return;
        const father = buildRigFromClone(gltf.scene, gltf.animations, [0, 0, 0], 0, 1.02);
        playClip(father, ['Block (unarmed)', 'Side dodge left', 'Talk with gestures', 'Idle']);
        rigs.father = father;
        scene.add(father.root);
      } catch {
        // ignore
      }
      setLoadingCount((c) => Math.max(0, c - 1));
      await yieldFrame();

      // 2. Recovery Agents (1 agent on low-power/mobile; 2 on desktop)
      try {
        const gltf = await loadCachedGLTF('/models/agent/The_Bodyguard.glb');
        if (disposed) return;
        const b1 = buildRigFromClone(gltf.scene, gltf.animations, [-1.3, 0, 0.35], 0.72, 1.0);
        playClip(b1, ['Phone call', 'Talk with gestures', 'Idle']);
        rigs.bouncer1 = b1;
        scene.add(b1.root);

        if (!isLowPowerDevice) {
          const b2 = buildRigFromClone(gltf.scene, gltf.animations, [1.3, 0, 0.35], -0.72, 1.0, 0.55);
          playClip(b2, ['Talk with gestures', 'Phone call', 'Idle']);
          rigs.bouncer2 = b2;
          scene.add(b2.root);
        }
      } catch {
        // ignore
      }
      setLoadingCount((c) => Math.max(0, c - 1));
      await yieldFrame();

      // 3. LoanMukti Advocate
      try {
        const gltf = await loadCachedGLTF('/models/advocate/The_Corporate_High-Flier.glb');
        if (disposed) return;
        const adv = buildRigFromClone(gltf.scene, gltf.animations, [0, 0, 5.8], Math.PI, 1.0);
        playClip(adv, ['Talk with gestures', 'Idle']);
        adv.root.visible = false;
        rigs.advocate = adv;
        scene.add(adv.root);
      } catch {
        // ignore
      }
      setLoadingCount((c) => Math.max(0, c - 1));
      await yieldFrame();

      // 4. Wife
      try {
        const gltf = await loadCachedGLTF('/models/wife/The_Female_Executive.glb');
        if (disposed) return;
        const wife = buildRigFromClone(gltf.scene, gltf.animations, [5.8, 0, 0.1], -0.3, 0.96);
        playClip(wife, ['Idle', 'Talk with gestures']);
        wife.root.visible = false;
        rigs.wife = wife;
        scene.add(wife.root);
      } catch {
        // ignore
      }
      setLoadingCount((c) => Math.max(0, c - 1));
      await yieldFrame();

      // 5. Son
      try {
        const gltf = await loadCachedGLTF('/models/borrower/The_Resort_Guest.glb');
        if (disposed) return;
        const son = buildRigFromClone(gltf.scene, gltf.animations, [-6.0, 0, 0.45], 0.35, 0.62);
        playClip(son, ['Idle']);
        son.root.visible = false;
        rigs.son = son;
        scene.add(son.root);
      } catch {
        // ignore
      }
      setLoadingCount((c) => Math.max(0, c - 1));
    };

    void loadSequentially();

    const clock = new THREE.Clock();
    let animId = 0;
    let isVisible = true;
    let lastRenderTime = 0;

    const animate = (now = 0) => {
      if (!isVisible || disposed) return;
      animId = requestAnimationFrame(animate);

      const isScrolling = Math.abs(targetProgressRef.current - currentProgressRef.current) > 0.002;
      // 60fps while scrolling; relaxed ~30fps when idle to keep CPU/GPU cool
      const minInterval = isScrolling ? 16 : 32;
      if (now - lastRenderTime < minInterval) return;
      lastRenderTime = now;

      const dt = Math.min(clock.getDelta(), 0.06);
      const t = clock.elapsedTime;

      currentProgressRef.current = THREE.MathUtils.lerp(
        currentProgressRef.current,
        targetProgressRef.current,
        0.2
      );
      const p = currentProgressRef.current;

      const shieldPhase = Math.max(0, Math.min(1, (p - 0.18) / 0.26));
      const advocateExit = Math.max(0, Math.min(1, (p - 0.55) / 0.2));
      const familyPhase = Math.max(0, Math.min(1, (p - 0.72) / 0.24));

      // Consistent Father
      if (rigs.father) {
        rigs.father.mixer.update(dt);
        if (p < 0.22) playClip(rigs.father, ['Block (unarmed)', 'Side dodge left']);
        else if (p < 0.52) playClip(rigs.father, ['Talk with gestures', 'Idle']);
        else if (p < 0.78) playClip(rigs.father, ['Handshake', 'Talk with gestures']);
        else playClip(rigs.father, ['Jump', 'Idle']);
      }

      // Recovery Agents
      const agentsActive = shieldPhase < 0.96;
      if (rigs.bouncer1) {
        rigs.bouncer1.root.visible = agentsActive;
        if (agentsActive) {
          rigs.bouncer1.mixer.update(dt);
          rigs.bouncer1.root.position.set(-1.3 - shieldPhase * 8.0, 0, 0.35 - shieldPhase * 3.0);
          if (shieldPhase > 0.12) playClip(rigs.bouncer1, ['Walk', 'Idle']);
          else playClip(rigs.bouncer1, ['Phone call', 'Talk with gestures']);
        }
      }

      if (rigs.bouncer2) {
        rigs.bouncer2.root.visible = agentsActive;
        if (agentsActive) {
          rigs.bouncer2.mixer.update(dt);
          rigs.bouncer2.root.position.set(1.3 + shieldPhase * 8.0, 0, 0.35 - shieldPhase * 3.0);
          if (shieldPhase > 0.12) playClip(rigs.bouncer2, ['Walk', 'Idle']);
          else playClip(rigs.bouncer2, ['Talk with gestures', 'Phone call']);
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
      if (rigs.wife) {
        rigs.wife.root.visible = familyActive;
        if (familyActive) {
          rigs.wife.mixer.update(dt);
          rigs.wife.root.position.x = THREE.MathUtils.lerp(5.8, 0.95, familyPhase);
          if (familyPhase > 0.1 && familyPhase < 0.85) playClip(rigs.wife, ['Walk', 'Idle']);
          else playClip(rigs.wife, ['Talk with gestures', 'Idle']);
        }
      }

      if (rigs.son) {
        rigs.son.root.visible = familyActive;
        if (familyActive) {
          rigs.son.mixer.update(dt);
          rigs.son.root.position.x = THREE.MathUtils.lerp(-6.0, -0.95, familyPhase);
          if (familyPhase > 0.78) playClip(rigs.son, ['Jump', 'Idle']);
          else if (familyPhase > 0.08) playClip(rigs.son, ['Slouch walk', 'Idle']);
          else playClip(rigs.son, ['Idle']);
        }
      }

      const ringOpacity = shieldPhase * (1 - familyPhase * 0.85) * 0.88;
      shieldRing.visible = ringOpacity > 0.01;
      if (shieldRing.visible) {
        shieldMat.opacity = ringOpacity;
        shieldRing.scale.setScalar(0.7 + shieldPhase * 0.48);
        shieldRing.rotation.z = t * 0.9;
      }

      // Smooth Parallax Camera framed cleanly below header text so heads stay uncropped
      camera.position.x = Math.sin(p * Math.PI * 1.4) * 0.7;
      camera.position.y = 1.9 - p * 0.12;
      camera.position.z = 6.35 - Math.sin(p * Math.PI) * 0.45;
      camera.lookAt(0, 1.4, 0);

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    const ro = new ResizeObserver(() => {
      if (!mount) return;
      const w = mount.clientWidth || window.innerWidth;
      const h = mount.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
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
      { threshold: 0.05 }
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
  }, [liteMode]);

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

  if (webglFailed || liteMode) {
    return (
      <section ref={containerRef} className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white border-y border-[#e8e8e4]">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-mono-num font-bold px-3 py-1 rounded-full bg-[#AADF37] border border-[#141414]">
                FAST STORY MODE
              </span>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#141414] mt-2">
                How LoanMukti Ends Recovery Harassment
              </h2>
            </div>
            {!webglFailed && (
              <button
                type="button"
                onClick={() => setLiteMode(false)}
                className="btn-3d-light px-4 py-2 text-xs cursor-pointer"
              >
                Switch to 3D View
              </button>
            )}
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
        {/* Live 3D WebGL Parallax Canvas */}
        <div ref={mountRef} className="absolute inset-0 w-full h-full" />

        {loadingCount > 0 && (
          <div className="sr-only" aria-live="polite">
            Initializing interactive view
          </div>
        )}

        {/* Lightweight Mode Safety Toggle */}
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20">
          <button
            type="button"
            onClick={() => setLiteMode(true)}
            className="px-3 py-1.5 rounded-full bg-white/90 border border-[#141414]/25 hover:border-[#141414] text-[11px] font-mono-num font-bold text-[#141414] shadow-sm cursor-pointer"
          >
            Fast 2D Mode
          </button>
        </div>

        {/* Film-Rule Overlaid Title */}
        <div
          className={`relative z-10 max-w-4xl mx-auto pt-5 sm:pt-7 px-4 text-center pointer-events-none transition-all duration-300 ${
            textVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-3'
          }`}
        >
          <span className="inline-block text-[11px] font-bold uppercase tracking-[0.22em] text-[#5B170E] bg-[#F6EFE2]/95 border border-[#D5B98C] px-4 py-1.5 rounded-full shadow-sm">
            {active.tag}
          </span>
          <h2 className="text-3xl sm:text-5xl font-bold text-[#110503] mt-3 tracking-tight leading-tight">
            {active.title}
          </h2>
          <p className="text-sm sm:text-base text-[#675440] mt-2 max-w-xl mx-auto bg-white/80 backdrop-blur-sm px-3 py-1 rounded-full">
            {active.desc}
          </p>
        </div>
      </div>
    </section>
  );
};
