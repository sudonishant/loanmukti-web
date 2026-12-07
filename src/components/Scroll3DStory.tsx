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

function setRigFrustumCulled(root: THREE.Object3D, culled: boolean) {
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.frustumCulled = culled;
    }
  });
}

function warmUpRigTextures(renderer: THREE.WebGLRenderer, root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    mats.forEach((m) => {
      const std = m as THREE.MeshStandardMaterial;
      if (!std) return;
      [std.map, std.normalMap, std.roughnessMap, std.metalnessMap, std.emissiveMap].forEach((tex) => {
        if (tex) {
          try {
            renderer.initTexture(tex);
          } catch {
            // ignore
          }
        }
      });
    });
  });
}

function buildRigFromClone(
  sourceScene: THREE.Object3D,
  animations: THREE.AnimationClip[],
  pos: [number, number, number],
  rotY: number,
  scale = 1
): LoadedRig {
  const cloned = SkeletonUtils.clone(sourceScene);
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

    const width = mount.clientWidth || window.innerWidth;
    const height = mount.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 1.55, 5.4);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    mount.appendChild(renderer.domElement);

    // Bright White Studio Lighting
    scene.add(new THREE.HemisphereLight(0xffffff, 0xe7dcc9, 1.45));
    const keyLight = new THREE.DirectionalLight(0xfff8eb, 1.55);
    keyLight.position.set(4, 7, 6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xd5b98c, 0.8);
    fillLight.position.set(-5, 4, 3);
    scene.add(fillLight);

    // Warm Pedestal Floor
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(4.8, 48),
      new THREE.MeshStandardMaterial({ color: 0xf6efe2, roughness: 0.95 })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Golden 3D Legal Shield Ring
    const shieldMat = new THREE.MeshStandardMaterial({
      color: 0xd5b98c,
      emissive: 0xb45309,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0,
      roughness: 0.2,
      metalness: 0.8,
    });
    const shieldRing = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.06, 12, 48), shieldMat);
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
    let compiledAll = false;

    const onAssetReady = (rigRoot?: THREE.Object3D) => {
      if (disposed) return;
      if (rigRoot) {
        warmUpRigTextures(renderer, rigRoot);
      }
      setLoadingCount((c) => {
        const next = Math.max(0, c - 1);
        if (next === 0 && !compiledAll) {
          compiledAll = true;
          try {
            // Force one full GPU compile + texture upload across all 6 rigs so later chapters never hitch
            Object.values(rigs).forEach((r) => {
              if (r) {
                r.root.visible = true;
                setRigFrustumCulled(r.root, false);
              }
            });
            renderer.compile(scene, camera);
            renderer.render(scene, camera);
            Object.values(rigs).forEach((r) => {
              if (r) {
                setRigFrustumCulled(r.root, true);
              }
            });
          } catch {
            // ignore compile errors
          }
        }
        return next;
      });
    };

    // 1. Father (Idle, Block (unarmed), Side dodge left, Talk with gestures, Handshake, Jump)
    loadCachedGLTF('/models/father_male/The_Airline_Pilot.glb')
      .then((gltf) => {
        if (disposed) return;
        const father = buildRigFromClone(gltf.scene, gltf.animations, [0, 0, 0], 0, 1.02);
        playClip(father, ['Block (unarmed)', 'Side dodge left', 'Talk with gestures', 'Idle']);
        rigs.father = father;
        scene.add(father.root);
        onAssetReady(father.root);
      })
      .catch(() => onAssetReady());

    // 2. Son (Idle, Slouch walk, Jump, etc.)
    loadCachedGLTF('/models/borrower/The_Resort_Guest.glb')
      .then((gltf) => {
        if (disposed) return;
        const son = buildRigFromClone(gltf.scene, gltf.animations, [-6.0, 0, 0.45], 0.35, 0.62);
        playClip(son, ['Idle']);
        rigs.son = son;
        scene.add(son.root);
        onAssetReady(son.root);
      })
      .catch(() => onAssetReady());

    // 3. LoanMukti Advocate (Idle, Talk with gestures, Handshake)
    loadCachedGLTF('/models/advocate/The_Corporate_High-Flier.glb')
      .then((gltf) => {
        if (disposed) return;
        const adv = buildRigFromClone(gltf.scene, gltf.animations, [0, 0, 5.8], Math.PI, 1.0);
        playClip(adv, ['Talk with gestures', 'Idle']);
        rigs.advocate = adv;
        scene.add(adv.root);
        onAssetReady(adv.root);
      })
      .catch(() => onAssetReady());

    // 4. Two Recovery Bouncers (Idle, Phone call, Fighting stance, Push, Stumble and recover, Walk)
    loadCachedGLTF('/models/agent/The_Bodyguard.glb')
      .then((gltf) => {
        if (disposed) return;
        const b1 = buildRigFromClone(gltf.scene, gltf.animations, [-1.25, 0, 0.35], 0.85, 1.03);
        playClip(b1, ['Push', 'Fighting stance']);
        rigs.bouncer1 = b1;
        scene.add(b1.root);

        const b2 = buildRigFromClone(gltf.scene, gltf.animations, [1.25, 0, 0.35], -0.85, 1.03);
        b2.root.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            if (mesh.material && !Array.isArray(mesh.material)) {
              const mat = mesh.material.clone() as THREE.MeshStandardMaterial;
              if (mat.color) mat.color.offsetHSL(0.55, 0.25, 0.08);
              mesh.material = mat;
            }
          }
        });
        playClip(b2, ['Fighting stance', 'Phone call']);
        rigs.bouncer2 = b2;
        scene.add(b2.root);
        onAssetReady(b1.root);
      })
      .catch(() => onAssetReady());

    // 5. Wife (Idle, Talk with gestures, Walk)
    loadCachedGLTF('/models/wife/The_Female_Executive.glb')
      .then((gltf) => {
        if (disposed) return;
        const wife = buildRigFromClone(gltf.scene, gltf.animations, [5.8, 0, 0.1], -0.3, 0.96);
        playClip(wife, ['Idle', 'Talk with gestures']);
        rigs.wife = wife;
        scene.add(wife.root);
        onAssetReady(wife.root);
      })
      .catch(() => onAssetReady());

    const clock = new THREE.Clock();
    let animId = 0;
    let isVisible = true;

    const animate = () => {
      if (!isVisible || disposed) return;
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();

      currentProgressRef.current = THREE.MathUtils.lerp(
        currentProgressRef.current,
        targetProgressRef.current,
        0.18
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

      // 2 Bouncers
      const bouncersActive = shieldPhase < 0.98;
      if (rigs.bouncer1) {
        rigs.bouncer1.root.visible = bouncersActive || !compiledAll;
        if (bouncersActive) {
          rigs.bouncer1.mixer.update(dt);
          rigs.bouncer1.root.position.set(-1.25 - shieldPhase * 8.0, 0, 0.35 - shieldPhase * 3.0);
          if (shieldPhase > 0.1 && shieldPhase < 0.45) playClip(rigs.bouncer1, ['Stumble and recover', 'Walk']);
          else if (shieldPhase >= 0.45) playClip(rigs.bouncer1, ['Walk', 'Idle']);
          else playClip(rigs.bouncer1, ['Push', 'Fighting stance']);
        }
      }

      if (rigs.bouncer2) {
        rigs.bouncer2.root.visible = bouncersActive || !compiledAll;
        if (bouncersActive) {
          rigs.bouncer2.mixer.update(dt);
          rigs.bouncer2.root.position.set(1.25 + shieldPhase * 8.0, 0, 0.35 - shieldPhase * 3.0);
          if (shieldPhase > 0.1 && shieldPhase < 0.45) playClip(rigs.bouncer2, ['Stumble and recover', 'Walk']);
          else if (shieldPhase >= 0.45) playClip(rigs.bouncer2, ['Walk', 'Idle']);
          else playClip(rigs.bouncer2, ['Fighting stance', 'Phone call']);
        }
      }

      // Advocate
      const advActive = shieldPhase > 0.02 && advocateExit < 0.98;
      if (rigs.advocate) {
        rigs.advocate.root.visible = advActive || !compiledAll;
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
        rigs.wife.root.visible = familyActive || !compiledAll;
        if (familyActive) {
          rigs.wife.mixer.update(dt);
          rigs.wife.root.position.x = THREE.MathUtils.lerp(5.8, 0.95, familyPhase);
          if (familyPhase > 0.1 && familyPhase < 0.85) playClip(rigs.wife, ['Walk', 'Idle']);
          else playClip(rigs.wife, ['Talk with gestures', 'Idle']);
        }
      }

      if (rigs.son) {
        rigs.son.root.visible = familyActive || !compiledAll;
        if (familyActive) {
          rigs.son.mixer.update(dt);
          rigs.son.root.position.x = THREE.MathUtils.lerp(-6.0, -0.95, familyPhase);
          if (familyPhase > 0.78) playClip(rigs.son, ['Jump', 'Idle']);
          else if (familyPhase > 0.08) playClip(rigs.son, ['Slouch walk', 'Idle']);
          else playClip(rigs.son, ['Idle']);
        }
      }

      const ringOpacity = shieldPhase * (1 - familyPhase * 0.85) * 0.92;
      shieldRing.visible = ringOpacity > 0.01;
      if (shieldRing.visible) {
        shieldMat.opacity = ringOpacity;
        shieldRing.scale.setScalar(0.7 + shieldPhase * 0.48);
        shieldRing.rotation.z = t * 0.9;
      }

      // Smooth Parallax Camera
      camera.position.x = Math.sin(p * Math.PI * 1.4) * 0.7;
      camera.position.y = 1.55 - p * 0.12;
      camera.position.z = 5.4 - Math.sin(p * Math.PI) * 0.45;
      camera.lookAt(0, 1.1, 0);

      renderer.render(scene, camera);
    };

    animate();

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
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  const chapters = [
    {
      tag: '01 · BOUNCERS & HARASSMENT',
      title: 'Recovery Bouncers Confronting You',
      desc: 'Two aggressive recovery bouncers push & intimidate the stressed borrower.',
    },
    {
      tag: '02 · ENTER LOANMUKTI SHIELD',
      title: 'Advocate Pushes Both Bouncers Away',
      desc: 'Our RBI 2026 Legal Shield rises — both bouncers stumble back and retreat.',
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

  if (webglFailed) return null;

  const active = chapters[chapterIdx];

  return (
    <section ref={containerRef} className="relative h-[320vh] bg-white border-b border-[#E7DCC9]">
      <div className="sticky top-16 h-[calc(100vh-4rem)] w-full overflow-hidden bg-white">
        {/* Live 3D WebGL Parallax Canvas */}
        <div ref={mountRef} className="absolute inset-0 w-full h-full" />

        {loadingCount > 0 && (
          <div className="sr-only" aria-live="polite">
            Initializing interactive view
          </div>
        )}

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
