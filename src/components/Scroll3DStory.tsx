import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { ArrowRight, ChevronDown, Loader2 } from 'lucide-react';

interface LoadedRig {
  root: THREE.Object3D;
  mixer: THREE.AnimationMixer;
  actions: Record<string, THREE.AnimationAction>;
  currentAction: string;
}

function playClip(rig: LoadedRig | null, preferredNames: string[]) {
  if (!rig) return;
  const available = Object.keys(rig.actions);
  if (available.length === 0) return;

  let targetName = available[0];
  for (const name of preferredNames) {
    const match = available.find((k) => k.toLowerCase().includes(name.toLowerCase()));
    if (match) {
      targetName = match;
      break;
    }
  }

  if (rig.currentAction === targetName) return;
  const next = rig.actions[targetName];
  const prev = rig.currentAction ? rig.actions[rig.currentAction] : null;
  if (prev) prev.fadeOut(0.3);
  next.reset().fadeIn(0.3).play();
  rig.currentAction = targetName;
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

  const [chapterIdx, setChapterIdx] = useState(0);
  const [textVisible, setTextVisible] = useState(true);
  const [progressPct, setProgressPct] = useState(0);
  const [loadingCount, setLoadingCount] = useState(5);

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      if (scrollable <= 0) return;
      const raw = -rect.top / scrollable;
      const p = Math.max(0, Math.min(1, raw));
      targetProgressRef.current = p;
      setProgressPct(Math.round(p * 100));

      const inTransition =
        (p > 0.21 && p < 0.27) ||
        (p > 0.51 && p < 0.57) ||
        (p > 0.77 && p < 0.83);
      setTextVisible(!inTransition);

      if (p < 0.25) setChapterIdx(0);
      else if (p < 0.55) setChapterIdx(1);
      else if (p < 0.80) setChapterIdx(2);
      else setChapterIdx(3);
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
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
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
      new THREE.CircleGeometry(4.8, 64),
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
    const shieldRing = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.06, 16, 64), shieldMat);
    shieldRing.position.set(0, 1.15, 0.9);
    scene.add(shieldRing);

    const loader = new GLTFLoader();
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

    // 1. Father (100% Male Crisp Professional Shirt & Trousers — Unique Outfit #1)
    loader.load(
      '/models/father_male/The_Airline_Pilot.glb',
      (gltf) => {
        if (disposed) return;
        const father = buildRigFromClone(gltf.scene, gltf.animations, [0, 0, 0], 0, 1.02);
        playClip(father, ['block', 'talk_gestures', 'idle']);
        rigs.father = father;
        scene.add(father.root);
        setLoadingCount((c) => Math.max(0, c - 1));
      },
      undefined,
      () => !disposed && setLoadingCount((c) => Math.max(0, c - 1))
    );

    // 2. Son (Casual Male Shirt & Trousers — Unique Outfit #2, No Camera/Props)
    loader.load(
      '/models/borrower/The_Resort_Guest.glb',
      (gltf) => {
        if (disposed) return;
        const son = buildRigFromClone(gltf.scene, gltf.animations, [-6.0, 0, 0.45], 0.35, 0.62);
        playClip(son, ['jump', 'idle']);
        rigs.son = son;
        scene.add(son.root);
        setLoadingCount((c) => Math.max(0, c - 1));
      },
      undefined,
      () => !disposed && setLoadingCount((c) => Math.max(0, c - 1))
    );

    // 3. LoanMukti Advocate (Formal Suit & Briefcase — Unique Outfit #3)
    loader.load(
      '/models/advocate/The_Corporate_High-Flier.glb',
      (gltf) => {
        if (disposed) return;
        const adv = buildRigFromClone(gltf.scene, gltf.animations, [0, 0, 5.8], Math.PI, 1.0);
        playClip(adv, ['talk_gestures', 'idle']);
        rigs.advocate = adv;
        scene.add(adv.root);
        setLoadingCount((c) => Math.max(0, c - 1));
      },
      undefined,
      () => !disposed && setLoadingCount((c) => Math.max(0, c - 1))
    );

    // 2. Two Recovery Bouncers (Single Download + Clone)
    loader.load(
      '/models/agent/The_Bodyguard.glb',
      (gltf) => {
        if (disposed) return;
        const b1 = buildRigFromClone(gltf.scene, gltf.animations, [-1.25, 0, 0.35], 0.85, 1.03);
        playClip(b1, ['push', 'fight_idle']);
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
        playClip(b2, ['fight_idle', 'phone_call']);
        rigs.bouncer2 = b2;
        scene.add(b2.root);
        setLoadingCount((c) => Math.max(0, c - 1));
      },
      undefined,
      () => !disposed && setLoadingCount((c) => Math.max(0, c - 1))
    );

    // 3. Wife (Daughter removed as requested)
    loader.load(
      '/models/wife/The_Female_Executive.glb',
      (gltf) => {
        if (disposed) return;
        const wife = buildRigFromClone(gltf.scene, gltf.animations, [5.8, 0, 0.1], -0.3, 0.96);
        playClip(wife, ['idle', 'talk_gestures']);
        rigs.wife = wife;
        scene.add(wife.root);
        setLoadingCount((c) => Math.max(0, c - 1));
      },
      undefined,
      () => !disposed && setLoadingCount((c) => Math.max(0, c - 1))
    );

    const clock = new THREE.Clock();
    let animId = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();

      currentProgressRef.current = THREE.MathUtils.lerp(
        currentProgressRef.current,
        targetProgressRef.current,
        0.075
      );
      const p = currentProgressRef.current;

      const shieldPhase = Math.max(0, Math.min(1, (p - 0.18) / 0.26));
      const advocateExit = Math.max(0, Math.min(1, (p - 0.55) / 0.2));
      const familyPhase = Math.max(0, Math.min(1, (p - 0.72) / 0.24));

      // Consistent Father
      if (rigs.father) {
        rigs.father.mixer.update(dt);
        if (p < 0.22) playClip(rigs.father, ['block', 'dodge_left']);
        else if (p < 0.52) playClip(rigs.father, ['talk_gestures', 'idle']);
        else if (p < 0.78) playClip(rigs.father, ['handshake', 'talk_gestures']);
        else playClip(rigs.father, ['jump', 'idle']);
      }

      // 2 Bouncers
      if (rigs.bouncer1) {
        rigs.bouncer1.mixer.update(dt);
        rigs.bouncer1.root.position.set(-1.25 - shieldPhase * 8.0, 0, 0.35 - shieldPhase * 3.0);
        if (shieldPhase > 0.1 && shieldPhase < 0.45) playClip(rigs.bouncer1, ['stumble_recover', 'walk']);
        else if (shieldPhase >= 0.45) playClip(rigs.bouncer1, ['walk', 'idle']);
        else playClip(rigs.bouncer1, ['push', 'fight_idle']);
      }

      if (rigs.bouncer2) {
        rigs.bouncer2.mixer.update(dt);
        rigs.bouncer2.root.position.set(1.25 + shieldPhase * 8.0, 0, 0.35 - shieldPhase * 3.0);
        if (shieldPhase > 0.1 && shieldPhase < 0.45) playClip(rigs.bouncer2, ['stumble_recover', 'walk']);
        else if (shieldPhase >= 0.45) playClip(rigs.bouncer2, ['walk', 'idle']);
        else playClip(rigs.bouncer2, ['fight_idle', 'phone_call']);
      }

      // Advocate
      if (rigs.advocate) {
        rigs.advocate.mixer.update(dt);
        const advZ = THREE.MathUtils.lerp(5.8, 1.15, shieldPhase) + advocateExit * 5.0;
        const advX = advocateExit * -3.8;
        rigs.advocate.root.position.set(advX, 0, advZ);
      }

      // Wife & Son
      if (rigs.wife) {
        rigs.wife.mixer.update(dt);
        rigs.wife.root.position.x = THREE.MathUtils.lerp(5.8, 0.95, familyPhase);
        if (familyPhase > 0.1 && familyPhase < 0.85) playClip(rigs.wife, ['walk', 'idle']);
        else playClip(rigs.wife, ['idle', 'talk_gestures']);
      }

      if (rigs.son) {
        rigs.son.mixer.update(dt);
        rigs.son.root.position.x = THREE.MathUtils.lerp(-6.0, -0.95, familyPhase);
        if (familyPhase > 0.78) playClip(rigs.son, ['jump', 'idle']);
        else playClip(rigs.son, ['idle']);
      }

      shieldMat.opacity = shieldPhase * (1 - familyPhase * 0.85) * 0.92;
      shieldRing.scale.setScalar(0.7 + shieldPhase * 0.48);
      shieldRing.rotation.z = t * 0.9;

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

    return () => {
      disposed = true;
      cancelAnimationFrame(animId);
      ro.disconnect();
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

  const active = chapters[chapterIdx];

  return (
    <section ref={containerRef} className="relative h-[320vh] bg-white border-b border-[#E7DCC9]">
      <div className="sticky top-16 h-[calc(100vh-4rem)] w-full overflow-hidden bg-white">
        {/* Live 3D WebGL Parallax Canvas */}
        <div ref={mountRef} className="absolute inset-0 w-full h-full" />

        {loadingCount > 0 && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex items-center gap-2 bg-[#5B170E] text-[#F6EFE2] px-5 py-2.5 rounded-full shadow-xl text-xs font-bold">
            <Loader2 className="w-4 h-4 animate-spin text-[#E8E7B0]" />
            Loading 3D Scene ({5 - loadingCount}/5)...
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

        {/* Minimal Parallax Progress Bar (No Slider Arrows!) */}
        <div className="absolute bottom-5 inset-x-0 z-10 px-4">
          <div className="max-w-xl mx-auto bg-white/90 backdrop-blur-md border border-[#D5B98C] rounded-full px-5 py-2.5 shadow-lg flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1">
              <span className="text-[11px] font-mono-num font-bold text-[#5B170E] shrink-0">
                {progressPct}%
              </span>
              <div className="h-1.5 flex-1 bg-[#E7DCC9] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#5B170E] transition-all duration-150"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="text-[11px] text-[#675440] hidden sm:inline shrink-0">
                Scroll <ChevronDown className="w-3 h-3 inline" />
              </span>
            </div>
            <Link
              to="/tools"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#5B170E] hover:bg-[#3D100A] text-[#E8E7B0] font-bold text-xs transition shrink-0"
            >
              Free Review <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
