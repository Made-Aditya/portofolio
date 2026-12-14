---
name: threejs-scene
description: >-
  Build and modify the interactive 3D pixel/voxel desk diorama in React Three
  Fiber v9 with continuous Creative Design <-> IT morphing, live monitor/laptop
  screens, pointer interactivity, strict GPU budgets, and accessibility fallbacks.
  Use whenever working in src/scene/.
---

# Three.js 3D Pixel Diorama & Morph Rules

The hero 3D scene is a stylized **3D pixel / voxel game diorama** viewed from an **over-the-shoulder (3/4 back-side) angle**: a character sitting on a chair at a desk, facing a main desktop monitor with an open laptop beside it. What appears on the screens—and the surrounding desk atmosphere—morphs seamlessly between **Creative Design** and **IT**.

## 1. 3D Pixel / Voxel Aesthetic Direction
- **Geometry:** Construct the character, swivel chair, desk, monitor, laptop, and props from clean voxel/box-art primitives or lightweight quantized meshes so silhouettes read immediately like a charming 3D pixel game.
- **Crisp Pixel Textures:** For all pixel-art textures and live screen `CanvasTexture` surfaces, enforce crisp texels:
  ```ts
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  ```
- **Screen-as-Storyteller:** Drive the main monitor and side laptop screens using offscreen 2D `<canvas>` textures (`THREE.CanvasTexture`) updated at a throttled pixel-art tick rate (e.g., 10–15 fps rather than 60 fps to save GPU and feel authentically pixel-animated):
  - **Creative Mode (`targetMorph -> 0`):** Main monitor shows a vibrant digital illustration / canvas with brush & pen UI; laptop shows color swatches/moodboard; desk highlights pen stylus, brush cup, sketchbook, warm sunbeams, and floating paint/dust motes.
  - **IT Mode (`targetMorph -> 1`):** Main monitor morphs into a dark blue-black multi-pane code editor / architecture graph with scrolling pixel code lines; laptop shows a live terminal/deployment status; desk highlights glowing mechanical keys, tech props, cool cyan/blue monitor glow, and subtle voxel data particles.

## 2. Continuous Morph Engine
- **Never drive 60fps updates from React props.** Read `useModeStore.getState().targetMorph` (`0` = Creative, `1` = IT) imperatively inside `useFrame`.
- Maintain a persistent `morphRef = useRef(0)` damped each frame:
  ```ts
  const clampedDelta = Math.min(delta, 0.05);
  morphRef.current = THREE.MathUtils.damp(morphRef.current, target, 3.5, clampedDelta);
  ```
- Synchronize from `morphRef.current`:
  - **Lighting & Skybox/Fog:** Bright gallery-white daylight (`#FAFBF7` + soft emerald-mint fill + vibrant poster desk accents) smoothly `Color.lerp`ing into nocturnal blue-black shadow (`#070C18`) with electric cyan/indigo screen rim-lights.
  - **Prop & Character Details:** Subtle posture/head tilt, voxel prop transitions (e.g., scale/flip between creative tools and tech gear), and screen cross-wipe/pixel-dissolve effect.
  - **Camera & Pointer Feel:** Subtle over-the-shoulder parallax reacting to cursor movement and scroll depth without ever exposing unfinished back-faces.

## 3. Interactivity Without Blocking UI
- Keep `<Canvas>` mounted persistently so mode switches and scrolling never recreate the WebGL context.
- Route pointer input via `eventSource={document.body}` (or passive window pointer refs) so cursor look-around works seamlessly behind glassmorphism UI cards without blocking text selection, buttons, or scrolling.

## 4. Strict Performance & Memory Budgets
- **Zero allocations in `useFrame`:** Pre-allocate reusable `THREE.Vector3`, `THREE.Color`, `THREE.Euler`, `THREE.Matrix4`, and offscreen 2D canvases in `useMemo` or module scope; mutate in place.
- **Instancing for Voxels:** Group repeated static voxel blocks with `InstancedMesh` or merged buffer geometries to keep draw calls low (< 50 draw calls target).
- **Clamp DPR:** Configure `<Canvas dpr={[1, 2]}>` so high-DPI screens stay cool and responsive.
- **Explicit disposal:** Dispose every custom `BufferGeometry`, `Material`, and `CanvasTexture` in `useEffect` cleanup.

## 5. Fallbacks & Accessibility
- Wrap `<Canvas>` in a WebGL ErrorBoundary and handle `webglcontextlost`, rendering a styled pixel-art/SVG desk illustration fallback tuned to the active mode.
- Under `prefers-reduced-motion: reduce`, disable camera parallax and floating particles, slow/pause screen blinking, and snap `morphRef.current` smoothly without camera swing.
