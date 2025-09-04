---
description: 'Three.js and React-Three-Fiber development standards and best practices for 3D applications'
applyTo:
  - '**/*three*/**/*.{ts,tsx,js,jsx}'
  - '**/*3d*/**/*.{ts,tsx,js,jsx}'
  - '**/components/**/*{Viewer,Scene,Model,Canvas}*.{ts,tsx,js,jsx}'
  - '**/*.{gltf,glb,stl,obj,fbx}'
---

# Three.js / React-Three-Fiber Instructions

## Principles
- Use **React-Three-Fiber (R3F)** for React integration and **@react-three/drei** helpers for controls, loaders, and HUD.
- The viewer is **interactive and performant**: minimize allocations per frame, dispose GPU resources, and avoid unnecessary state churn.

## Scene & Units
- Coordinate system: `+X` right, `+Y` up, `+Z` toward camera.
- Use **millimeters** for print fidelity; convert external assets as needed.
- Printer bed lies on the **XZ plane** at `y = 0`; keep models resting on the bed by default.

## Canvas & Camera
- Default camera: perspective with `fov ≈ 50`, position `[x=2, y=2, z=2]` relative to scene scale.
- Include **OrbitControls** with constrained polar angles to prevent flipping under the bed.
- Add soft ambient + one directional light; prefer **physicallyCorrectLights** and correct **colorSpace**.

## Loading Assets
- Prefer **GLTF/GLB** for efficiency; support **STL/OBJ** via loaders when needed.
- After load: **center and scale** model to expected units; compute bounding box once and cache it.
- Validate normals; if missing, recompute.

## Transformations
- Use `mesh.scale`, `mesh.rotation`, `mesh.position` for basic transforms.
- Provide **axis gizmos** or numeric inputs for precision.
- For "fit to bed", compute bounding box; scale uniformly to fit within printer volume margins.

## Performance
- Wrap heavy geometry/material creation in `useMemo`.
- Prefer `InstancedMesh` for many identical items.
- Avoid creating new objects inside `useFrame`; keep the frame loop light.
- Always **dispose** geometries, materials, and textures on unmount.

## Materials & Rendering
- Use `meshStandardMaterial` (or GLTF materials). Enable shadows only if necessary.
- Set renderer to `outputColorSpace = SRGBColorSpace` and choose an appropriate `toneMapping`.
- Keep post-processing minimal; prioritize clarity over flair.

## Interaction
- Use **raycasting** for selection/drag on the bed plane.
- Provide snapping (grid increments) and rotation snapping (e.g., 15°).
- Keep all interactive components as **client components** in Next.js (`"use client"`).

## Error Handling
- On loader failure, show a non-blocking UI with retry and supported formats list.
- Gracefully handle oversized meshes: show a hint to simplify or scale.

## Testing & Debugging
- Add a debug HUD (toggleable) displaying FPS, triangle count, and bounding box dims.
- For visual regressions, capture deterministic camera states and compare screenshots.

## Anti-Patterns (Avoid)
- Mutating Three.js objects outside React lifecycle without refs.
- Doing expensive boolean ops in the render thread (offload to backend or a worker).
- Running heavy logic inside `useFrame` when an effect or memo would suffice.

## Minimal Viewer Skeleton (R3F)
```tsx
"use client";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Grid, Bounds } from "@react-three/drei";
import * as THREE from "three";

export default function Viewer() {
  return (
    <div className="h-[500px] w-full rounded-xl overflow-hidden border">
      <Canvas
        camera={{ position: [250, 200, 250], fov: 50 }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
        }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[300, 300, 300]} intensity={0.8} />
        {/* Printer bed: 220x220 mm example */}
        <Grid args={[220, 220]} cellSize={10} />
        <Bounds fit clip observe margin={1}>
          {/* Model goes here */}
        </Bounds>
        <OrbitControls makeDefault enableDamping dampingFactor={0.08} />
      </Canvas>
    </div>
  );
}
```

## Common Hooks & Patterns
- Use `useFrame` for animation loops, but keep logic minimal
- Use `useThree` to access camera, renderer, scene, and other R3F state
- Use `useLoader` for asset loading with proper error boundaries
- Implement `useRef` for direct Three.js object manipulation
- Use `useMemo` for expensive calculations that don't need to run every frame

## Memory Management
- Always call `geometry.dispose()`, `material.dispose()`, and `texture.dispose()` on cleanup
- Use `useEffect` cleanup functions to dispose resources
- Monitor memory usage with browser dev tools
- Implement object pooling for frequently created/destroyed objects

## File Organization
```
components/
├── 3D/
│   ├── Viewer/
│   │   ├── index.tsx
│   │   ├── Scene.tsx
│   │   └── Controls.tsx
│   ├── Models/
│   │   ├── STLLoader.tsx
│   │   └── GLTFLoader.tsx
│   └── UI/
│       ├── DebugHUD.tsx
│       └── TransformGizmo.tsx
```
