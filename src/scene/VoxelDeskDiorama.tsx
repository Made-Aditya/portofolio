import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useModeStore } from '../store/useModeStore';
import { createScreenBuffers, renderScreensFrame } from './screenRenderer';

// Module-scoped reusable objects — strictly ZERO allocations inside useFrame!
const COLOR_BG_CREATIVE = new THREE.Color('#FAFBF7');
const COLOR_BG_IT = new THREE.Color('#070C18');
const COLOR_DESK_CREATIVE = new THREE.Color('#F2EFE9');
const COLOR_DESK_IT = new THREE.Color('#162138');
const COLOR_SHIRT_CREATIVE = new THREE.Color('#14B866');
const COLOR_SHIRT_IT = new THREE.Color('#1E293B');
const COLOR_ACCENT_CREATIVE = new THREE.Color('#2563EB');
const COLOR_ACCENT_IT = new THREE.Color('#38BDF8');
const COLOR_KEYLIGHT_CREATIVE = new THREE.Color('#FFFFFF');
const COLOR_KEYLIGHT_IT = new THREE.Color('#38BDF8');
const COLOR_FILL_CREATIVE = new THREE.Color('#D8F5E3');
const COLOR_FILL_IT = new THREE.Color('#4F46E5');
const COLOR_PARTICLE_CREATIVE = new THREE.Color('#16C768');
const COLOR_PARTICLE_IT = new THREE.Color('#38BDF8');
const COLOR_FLOOR_CREATIVE = new THREE.Color('#EAF3E6');

const TMP_COLOR = new THREE.Color();
const TMP_MATRIX = new THREE.Matrix4();
const TMP_POS = new THREE.Vector3();
const TMP_QUAT = new THREE.Quaternion();
const TMP_SCALE = new THREE.Vector3();
const TMP_EULER = new THREE.Euler();
const LOOK_TARGET = new THREE.Vector3();

const PARTICLE_COUNT = 28;

interface VoxelDeskDioramaProps {
  reducedMotion: boolean;
}

export function VoxelDeskDiorama({ reducedMotion }: VoxelDeskDioramaProps) {
  const { gl, size } = useThree();

  const morphRef = useRef<number>(
    useModeStore.getState().targetMorph
  );
  const lastScreenDrawRef = useRef<number>(-1);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const rootGroupRef = useRef<THREE.Group>(null);
  const headGroupRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const creativePropsRef = useRef<THREE.Group>(null);
  const itPropsRef = useRef<THREE.Group>(null);

  const deskMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const floorMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const { shirtMaterial, earcupMaterial } = useMemo(() => {
    const shirt = new THREE.MeshStandardMaterial({
      color: COLOR_SHIRT_CREATIVE,
      roughness: 0.78,
    });
    const earcup = new THREE.MeshStandardMaterial({
      color: COLOR_ACCENT_CREATIVE,
      roughness: 0.45,
    });
    return { shirtMaterial: shirt, earcupMaterial: earcup };
  }, []);

  const ambientLightRef = useRef<THREE.AmbientLight>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const screenBounceLightRef = useRef<THREE.PointLight>(null);
  const particlesRef = useRef<THREE.InstancedMesh>(null);
  const particleMatRef = useRef<THREE.MeshBasicMaterial>(null);

  // Track pointer globally so glass UI never blocks subtle 3D parallax
  useEffect(() => {
    if (reducedMotion) return;
    const onMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerRef.current.y = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reducedMotion]);

  // Crisp pixel-art live screen CanvasTextures + checkerboard voxel rug texture
  const { screenBuffers, monitorTexture, laptopTexture, rugTexture } = useMemo(() => {
    const buffers = createScreenBuffers();
    renderScreensFrame(buffers, 0, useModeStore.getState().targetMorph);

    const monTex = new THREE.CanvasTexture(buffers.monitorCanvas);
    monTex.magFilter = THREE.NearestFilter;
    monTex.minFilter = THREE.NearestFilter;
    monTex.generateMipmaps = false;
    monTex.colorSpace = THREE.SRGBColorSpace;

    const lapTex = new THREE.CanvasTexture(buffers.laptopCanvas);
    lapTex.magFilter = THREE.NearestFilter;
    lapTex.minFilter = THREE.NearestFilter;
    lapTex.generateMipmaps = false;
    lapTex.colorSpace = THREE.SRGBColorSpace;

    const rugCanvas = document.createElement('canvas');
    rugCanvas.width = 16;
    rugCanvas.height = 16;
    const rCtx = rugCanvas.getContext('2d');
    if (rCtx) {
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const edge = x === 0 || y === 0 || x === 15 || y === 15;
          rCtx.fillStyle = edge
            ? '#88C4A0'
            : (x + y) % 2 === 0
              ? '#EEF5EC'
              : '#E2EFE0';
          rCtx.fillRect(x, y, 1, 1);
        }
      }
    }
    const rugTex = new THREE.CanvasTexture(rugCanvas);
    rugTex.magFilter = THREE.NearestFilter;
    rugTex.minFilter = THREE.NearestFilter;
    rugTex.generateMipmaps = false;

    return {
      screenBuffers: buffers,
      monitorTexture: monTex,
      laptopTexture: lapTex,
      rugTexture: rugTex,
    };
  }, []);

  // Precomputed floating voxel particle seeds
  const particleSeeds = useMemo(() => {
    return Array.from({ length: PARTICLE_COUNT }, (_, i) => {
      const angle = (i / PARTICLE_COUNT) * Math.PI * 2;
      const radius = 1.35 + ((i * 7) % 11) * 0.11;
      return {
        x: Math.cos(angle) * radius,
        y: -0.2 + ((i * 5) % 9) * 0.22,
        z: Math.sin(angle) * radius * 0.85,
        speed: 0.45 + (i % 5) * 0.14,
        phase: i * 0.7,
        scale: 0.032 + (i % 3) * 0.014,
      };
    });
  }, []);

  // Explicit WebGL resource disposal per threejs-scene skill
  useEffect(() => {
    return () => {
      monitorTexture.dispose();
      laptopTexture.dispose();
      rugTexture.dispose();
      shirtMaterial.dispose();
      earcupMaterial.dispose();
    };
  }, [monitorTexture, laptopTexture, rugTexture, shirtMaterial, earcupMaterial]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const elapsed = state.clock.elapsedTime;
    const target = useModeStore.getState().targetMorph;

    morphRef.current = reducedMotion
      ? target
      : THREE.MathUtils.damp(morphRef.current, target, 3.6, delta);
    const m = morphRef.current;

    // Clear color blends seamlessly with CSS --bg-canvas
    TMP_COLOR.copy(COLOR_BG_CREATIVE).lerp(COLOR_BG_IT, m);
    gl.setClearColor(TMP_COLOR, 0);

    // Update live pixel screens at a crisp ~12fps retro cadence
    if (
      elapsed - lastScreenDrawRef.current >= 1 / 12 ||
      Math.abs(target - m) > 0.015
    ) {
      lastScreenDrawRef.current = elapsed;
      renderScreensFrame(screenBuffers, reducedMotion ? 0 : elapsed, m);
      monitorTexture.needsUpdate = true;
      laptopTexture.needsUpdate = true;
    }

    // Material color morphs
    if (deskMatRef.current) {
      deskMatRef.current.color.copy(COLOR_DESK_CREATIVE).lerp(COLOR_DESK_IT, m);
    }
    shirtMaterial.color.copy(COLOR_SHIRT_CREATIVE).lerp(COLOR_SHIRT_IT, m);
    earcupMaterial.color.copy(COLOR_ACCENT_CREATIVE).lerp(COLOR_ACCENT_IT, m);
    if (floorMatRef.current) {
      TMP_COLOR.copy(COLOR_FLOOR_CREATIVE).lerp(COLOR_BG_IT, m * 0.85);
      floorMatRef.current.color.copy(TMP_COLOR);
    }

    // Lighting morph: Warm studio sunbeam <-> Nocturnal blue-black + screen glow
    if (ambientLightRef.current) {
      ambientLightRef.current.color
        .copy(COLOR_FILL_CREATIVE)
        .lerp(COLOR_FILL_IT, m);
      ambientLightRef.current.intensity = THREE.MathUtils.lerp(1.35, 0.72, m);
    }
    if (keyLightRef.current) {
      keyLightRef.current.color
        .copy(COLOR_KEYLIGHT_CREATIVE)
        .lerp(COLOR_KEYLIGHT_IT, m);
      keyLightRef.current.intensity = THREE.MathUtils.lerp(2.1, 1.15, m);
    }
    if (screenBounceLightRef.current) {
      screenBounceLightRef.current.color
        .copy(COLOR_PARTICLE_CREATIVE)
        .lerp(COLOR_KEYLIGHT_IT, m);
      screenBounceLightRef.current.intensity = THREE.MathUtils.lerp(0.65, 2.35, m);
    }

    // Prop swap scaling (Creative pen/brush/sketchbook <-> IT mech keyboard/server tower)
    const creativeScale = Math.max(0.001, 1 - m);
    const itScale = Math.max(0.001, m);
    if (creativePropsRef.current) {
      creativePropsRef.current.scale.setScalar(creativeScale);
      creativePropsRef.current.visible = creativeScale > 0.02;
    }
    if (itPropsRef.current) {
      itPropsRef.current.scale.setScalar(itScale);
      itPropsRef.current.visible = itScale > 0.02;
    }

    // Character subtle working animation (drawing in Creative, typing in IT)
    if (!reducedMotion) {
      if (headGroupRef.current) {
        headGroupRef.current.rotation.y =
          Math.sin(elapsed * 1.1) * 0.08 - m * 0.05;
        headGroupRef.current.rotation.x =
          -0.06 + Math.sin(elapsed * 2.2) * 0.03;
      }
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x =
          -0.55 + Math.sin(elapsed * (m > 0.5 ? 7.5 : 3.2)) * 0.06;
        rightArmRef.current.rotation.y =
          (1 - m) * Math.cos(elapsed * 2.6) * 0.08;
      }
      if (leftArmRef.current) {
        leftArmRef.current.rotation.x =
          -0.5 + Math.cos(elapsed * (m > 0.5 ? 7.5 : 2.1)) * (m > 0.5 ? 0.06 : 0.025);
      }
    }

    // Floating pixel dust / data voxels
    if (particlesRef.current && particleMatRef.current) {
      particleMatRef.current.color
        .copy(COLOR_PARTICLE_CREATIVE)
        .lerp(COLOR_PARTICLE_IT, m);
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const s = particleSeeds[i];
        const yOffset = reducedMotion
          ? 0
          : Math.sin(elapsed * s.speed + s.phase) * 0.16;
        TMP_POS.set(s.x, s.y + yOffset, s.z);
        TMP_EULER.set(
          reducedMotion ? 0 : elapsed * 0.5 + s.phase,
          reducedMotion ? 0 : elapsed * 0.7 + s.phase,
          0
        );
        TMP_QUAT.setFromEuler(TMP_EULER);
        TMP_SCALE.setScalar(s.scale);
        TMP_MATRIX.compose(TMP_POS, TMP_QUAT, TMP_SCALE);
        particlesRef.current.setMatrixAt(i, TMP_MATRIX);
      }
      particlesRef.current.instanceMatrix.needsUpdate = true;
    }

    // Responsive stage placement: right-framed on desktop, centered on narrow screens
    const isDesktop = size.width >= 1024;
    const targetStageX = isDesktop ? 0.92 : 0.0;
    const targetStageY = isDesktop ? -0.18 : 0.18;
    if (rootGroupRef.current) {
      rootGroupRef.current.position.x = THREE.MathUtils.damp(
        rootGroupRef.current.position.x,
        targetStageX,
        4,
        delta
      );
      rootGroupRef.current.position.y = THREE.MathUtils.damp(
        rootGroupRef.current.position.y,
        targetStageY,
        4,
        delta
      );
      const targetRotY = reducedMotion
        ? -0.08
        : -0.08 + pointerRef.current.x * 0.16;
      const targetRotX = reducedMotion ? 0.02 : pointerRef.current.y * 0.07;
      rootGroupRef.current.rotation.y = THREE.MathUtils.damp(
        rootGroupRef.current.rotation.y,
        targetRotY,
        3.2,
        delta
      );
      rootGroupRef.current.rotation.x = THREE.MathUtils.damp(
        rootGroupRef.current.rotation.x,
        targetRotX,
        3.2,
        delta
      );
    }

    // Over-the-shoulder 3/4 back-right camera looking past character to monitor + laptop
    const camScale = isDesktop ? 1 : 1.18;
    state.camera.position.set(2.38 * camScale, 1.62 * camScale, 2.68 * camScale);
    LOOK_TARGET.set(isDesktop ? 0.32 : 0.02, 0.22, -0.18);
    state.camera.lookAt(LOOK_TARGET);
  });

  return (
    <>
      <ambientLight ref={ambientLightRef} intensity={1.25} />
      <directionalLight
        ref={keyLightRef}
        position={[3.5, 5.2, 2.8]}
        intensity={2.0}
      />
      <pointLight
        ref={screenBounceLightRef}
        position={[0.1, 0.62, -0.15]}
        distance={3.6}
        intensity={1.1}
      />

      <group ref={rootGroupRef} position={[0.85, -0.18, 0]}>
        {/* Voxel Diorama Base Rug / Platform */}
        <mesh position={[0.05, -0.94, 0.12]}>
          <boxGeometry args={[3.5, 0.12, 2.8]} />
          <meshStandardMaterial
            ref={floorMatRef}
            map={rugTexture}
            roughness={0.92}
          />
        </mesh>

        {/* ===================== DESK ===================== */}
        <group position={[0.05, -0.12, -0.32]}>
          {/* Tabletop */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[2.95, 0.11, 1.28]} />
            <meshStandardMaterial ref={deskMatRef} roughness={0.78} />
          </mesh>
          {/* Four voxel desk legs */}
          {(
            [
              [-1.34, -0.44, -0.52],
              [1.34, -0.44, -0.52],
              [-1.34, -0.44, 0.52],
              [1.34, -0.44, 0.52],
            ] as const
          ).map(([lx, ly, lz], idx) => (
            <mesh key={idx} position={[lx, ly, lz]}>
              <boxGeometry args={[0.11, 0.78, 0.11]} />
              <meshStandardMaterial color="#1E2430" roughness={0.7} />
            </mesh>
          ))}
        </group>

        {/* ===================== MAIN DESKTOP MONITOR ===================== */}
        <group position={[-0.18, 0.48, -0.66]}>
          {/* Stand base & neck */}
          <mesh position={[0, -0.52, -0.04]}>
            <boxGeometry args={[0.48, 0.05, 0.32]} />
            <meshStandardMaterial color="#1B2230" roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.28, -0.08]}>
            <boxGeometry args={[0.12, 0.46, 0.1]} />
            <meshStandardMaterial color="#252F42" roughness={0.6} />
          </mesh>
          {/* Outer Voxel Monitor Frame */}
          <mesh position={[0, 0.08, -0.03]}>
            <boxGeometry args={[1.48, 0.94, 0.1]} />
            <meshStandardMaterial color="#151C28" roughness={0.5} />
          </mesh>
          {/* Live Pixel Screen Surface (facing +Z toward the seated character & viewer) */}
          <mesh position={[0, 0.09, 0.025]}>
            <planeGeometry args={[1.34, 0.82]} />
            <meshBasicMaterial map={monitorTexture} toneMapped={false} />
          </mesh>
          {/* Power LED voxel */}
          <mesh position={[0.62, -0.33, 0.026]}>
            <boxGeometry args={[0.04, 0.025, 0.01]} />
            <meshBasicMaterial color="#38BDF8" />
          </mesh>
        </group>

        {/* ===================== OPEN LAPTOP BESIDE MONITOR ===================== */}
        <group position={[0.92, -0.04, -0.38]} rotation={[0, -0.34, 0]}>
          {/* Laptop aluminum/dark base + keyboard deck */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.74, 0.045, 0.52]} />
            <meshStandardMaterial color="#2A3448" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.026, -0.02]}>
            <boxGeometry args={[0.62, 0.01, 0.28]} />
            <meshStandardMaterial color="#121824" roughness={0.8} />
          </mesh>
          {/* Hinged Laptop Lid + Live Pixel Screen */}
          <group position={[0, 0.025, -0.24]} rotation={[-0.28, 0, 0]}>
            <mesh position={[0, 0.24, 0]}>
              <boxGeometry args={[0.74, 0.48, 0.035]} />
              <meshStandardMaterial color="#1E2636" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.24, 0.02]}>
              <planeGeometry args={[0.66, 0.41]} />
              <meshBasicMaterial map={laptopTexture} toneMapped={false} />
            </mesh>
          </group>
        </group>

        {/* ===================== MORPHING DESK PROPS ===================== */}
        {/* Creative Mode Props: Pen Tablet, Brush Cup & Sketchbook */}
        <group ref={creativePropsRef} position={[0, 0, 0]}>
          {/* Drawing Pen Tablet in front of character */}
          <group position={[-0.18, -0.04, -0.08]} rotation={[0.14, 0, 0]}>
            <mesh>
              <boxGeometry args={[0.62, 0.035, 0.4]} />
              <meshStandardMaterial color="#2A211D" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.021, 0]}>
              <boxGeometry args={[0.48, 0.008, 0.3]} />
              <meshStandardMaterial color="#FFF7EA" roughness={0.5} />
            </mesh>
          </group>
          {/* Ceramic Brush & Pen Cup */}
          <group position={[-1.08, 0.04, -0.5]}>
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[0.18, 0.22, 0.18]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
            </mesh>
            <mesh position={[-0.03, 0.18, 0]} rotation={[0, 0, 0.16]}>
              <boxGeometry args={[0.03, 0.24, 0.03]} />
              <meshStandardMaterial color="#16C768" />
            </mesh>
            <mesh position={[0.03, 0.2, 0.02]} rotation={[0.1, 0, -0.14]}>
              <boxGeometry args={[0.03, 0.26, 0.03]} />
              <meshStandardMaterial color="#2563EB" />
            </mesh>
            <mesh position={[0, 0.17, -0.03]} rotation={[-0.12, 0, 0.05]}>
              <boxGeometry args={[0.03, 0.22, 0.03]} />
              <meshStandardMaterial color="#EC4899" />
            </mesh>
          </group>
          {/* Open Sketchbook */}
          <group position={[-1.02, -0.045, -0.06]} rotation={[0, 0.24, 0]}>
            <mesh>
              <boxGeometry args={[0.44, 0.04, 0.34]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.85} />
            </mesh>
            <mesh position={[-0.09, 0.024, 0]}>
              <boxGeometry args={[0.14, 0.008, 0.22]} />
              <meshStandardMaterial color="#16C768" />
            </mesh>
            <mesh position={[0.1, 0.024, 0.03]}>
              <boxGeometry args={[0.14, 0.008, 0.16]} />
              <meshStandardMaterial color="#F59E0B" />
            </mesh>
          </group>
        </group>

        {/* IT Mode Props: Illuminated Mech Keyboard, Mini Server Tower & Mug */}
        <group ref={itPropsRef} position={[0, 0, 0]}>
          {/* Backlit Mechanical Keyboard */}
          <group position={[-0.18, -0.045, -0.08]}>
            <mesh>
              <boxGeometry args={[0.64, 0.04, 0.24]} />
              <meshStandardMaterial color="#0F172A" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.024, 0]}>
              <boxGeometry args={[0.58, 0.012, 0.18]} />
              <meshBasicMaterial color="#38BDF8" />
            </mesh>
            <mesh position={[0, 0.031, 0]}>
              <boxGeometry args={[0.55, 0.012, 0.15]} />
              <meshStandardMaterial color="#1E293B" roughness={0.6} />
            </mesh>
          </group>
          {/* Mini Edge Server / Node Tower */}
          <group position={[-1.08, 0.12, -0.46]}>
            <mesh>
              <boxGeometry args={[0.28, 0.42, 0.36]} />
              <meshStandardMaterial color="#0B1324" roughness={0.45} />
            </mesh>
            <mesh position={[0.08, 0.12, 0.182]}>
              <boxGeometry args={[0.08, 0.025, 0.01]} />
              <meshBasicMaterial color="#22D3EE" />
            </mesh>
            <mesh position={[0.08, 0.06, 0.182]}>
              <boxGeometry args={[0.08, 0.025, 0.01]} />
              <meshBasicMaterial color="#6366F1" />
            </mesh>
          </group>
          {/* Dark Coder Mug */}
          <mesh position={[0.42, 0.02, -0.08]}>
            <boxGeometry args={[0.13, 0.16, 0.13]} />
            <meshStandardMaterial color="#1E293B" roughness={0.4} />
          </mesh>
        </group>

        {/* ===================== SEATED VOXEL CHARACTER & CHAIR ===================== */}
        {/* Positioned so camera sees his 3/4 back-right silhouette facing monitor & laptop */}
        <group position={[-0.24, -0.22, 0.56]}>
          {/* Swivel Chair Base, Stem, Seat & Backrest */}
          <group position={[0, -0.22, 0.06]}>
            {/* Cross wheel base */}
            <mesh position={[0, -0.38, 0]}>
              <boxGeometry args={[0.66, 0.05, 0.12]} />
              <meshStandardMaterial color="#1A202C" />
            </mesh>
            <mesh position={[0, -0.38, 0]}>
              <boxGeometry args={[0.12, 0.05, 0.66]} />
              <meshStandardMaterial color="#1A202C" />
            </mesh>
            {/* Central stem */}
            <mesh position={[0, -0.2, 0]}>
              <boxGeometry args={[0.1, 0.34, 0.1]} />
              <meshStandardMaterial color="#2D3748" />
            </mesh>
            {/* Seat cushion */}
            <mesh position={[0, -0.02, -0.02]}>
              <boxGeometry args={[0.58, 0.1, 0.56]} />
              <meshStandardMaterial color="#232B3A" roughness={0.8} />
            </mesh>
            {/* Backrest (slightly lower frame so character's shoulders & screen stay prominent) */}
            <mesh position={[0, 0.34, 0.24]}>
              <boxGeometry args={[0.52, 0.56, 0.09]} />
              <meshStandardMaterial color="#1E2533" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.12, 0.25]}>
              <boxGeometry args={[0.14, 0.28, 0.07]} />
              <meshStandardMaterial color="#384459" />
            </mesh>
          </group>

          {/* Voxel Legs (seated) */}
          <mesh position={[-0.13, -0.18, -0.18]}>
            <boxGeometry args={[0.18, 0.16, 0.42]} />
            <meshStandardMaterial color="#1F2937" roughness={0.85} />
          </mesh>
          <mesh position={[0.13, -0.18, -0.18]}>
            <boxGeometry args={[0.18, 0.16, 0.42]} />
            <meshStandardMaterial color="#1F2937" roughness={0.85} />
          </mesh>

          {/* Voxel Torso / Hoodie-Overshirt (morphs color between Creative & IT) */}
          <mesh position={[0, 0.22, 0.02]} material={shirtMaterial}>
            <boxGeometry args={[0.48, 0.56, 0.28]} />
          </mesh>
          {/* Collar / Hood detail on back of shoulders */}
          <mesh position={[0, 0.48, 0.08]}>
            <boxGeometry args={[0.38, 0.11, 0.22]} />
            <meshStandardMaterial color="#292220" roughness={0.8} />
          </mesh>

          {/* Left & Right Voxel Arms reaching forward toward desk */}
          <group ref={leftArmRef} position={[-0.31, 0.4, 0]} rotation={[-0.52, 0.12, 0]}>
            <mesh position={[0, -0.18, -0.14]} material={shirtMaterial}>
              <boxGeometry args={[0.15, 0.42, 0.16]} />
            </mesh>
            <mesh position={[0, -0.4, -0.22]}>
              <boxGeometry args={[0.13, 0.13, 0.13]} />
              <meshStandardMaterial color="#E5B28A" roughness={0.7} />
            </mesh>
          </group>

          <group ref={rightArmRef} position={[0.31, 0.4, 0]} rotation={[-0.56, -0.1, 0]}>
            <mesh position={[0, -0.18, -0.14]} material={shirtMaterial}>
              <boxGeometry args={[0.15, 0.42, 0.16]} />
            </mesh>
            <mesh position={[0, -0.4, -0.22]}>
              <boxGeometry args={[0.13, 0.13, 0.13]} />
              <meshStandardMaterial color="#E5B28A" roughness={0.7} />
            </mesh>
          </group>

          {/* Voxel Head + Hair + Studio/Coder Headphones */}
          <group ref={headGroupRef} position={[0, 0.72, 0]}>
            {/* Head block */}
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[0.38, 0.38, 0.38]} />
              <meshStandardMaterial color="#E5B28A" roughness={0.72} />
            </mesh>
            {/* Layered voxel hair (top + back + sideburn pixels) */}
            <mesh position={[0, 0.16, 0.02]}>
              <boxGeometry args={[0.41, 0.12, 0.41]} />
              <meshStandardMaterial color="#201815" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.02, 0.16]}>
              <boxGeometry args={[0.4, 0.28, 0.11]} />
              <meshStandardMaterial color="#201815" roughness={0.85} />
            </mesh>
            {/* Headphone band & earcups */}
            <mesh position={[0, 0.22, 0]}>
              <boxGeometry args={[0.45, 0.05, 0.09]} />
              <meshStandardMaterial color="#182030" />
            </mesh>
            <mesh position={[-0.22, 0.01, 0]} material={earcupMaterial}>
              <boxGeometry args={[0.07, 0.16, 0.15]} />
            </mesh>
            <mesh position={[0.22, 0.01, 0]} material={earcupMaterial}>
              <boxGeometry args={[0.07, 0.16, 0.15]} />
            </mesh>
          </group>
        </group>

        {/* ===================== FLOATING PIXEL MOTES (1 DRAW CALL) ===================== */}
        <instancedMesh
          ref={particlesRef}
          args={[undefined, undefined, PARTICLE_COUNT]}
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial
            ref={particleMatRef}
            transparent
            opacity={0.78}
          />
        </instancedMesh>
      </group>
    </>
  );
}
