# PRT-B.1 — Reactive Carbon Interactive Environment Report

**Status**: **PASS** (Shared native WebGL2 engine, `BG-A`/`BG-B`/`BG-C` treatments, comparison controls, and full verification complete; awaiting human creative selection)  
**Branch**: `prt-b-1-reactive-environment` (branched from `prt-b-cinematic-exhibitions` @ `95abb38`)  
**Prototype URL**: `/prototype/hero` (`robots: { index: false, follow: false }`)  
**Date**: 2026-12-04

---

## 1. Executive Summary

- Replaced the temporary `EngineeringFieldCanvas` plus-sign grid with a **zero-dependency, shared native WebGL2 rendering engine** (`src/motion/environment/`) supporting three selectable material treatments (`BG-A`, `BG-B`, `BG-C`, plus `Off`) inside `/prototype/hero`.
- Preserved `M02`, `HARDIK RANA`, `P06` `#020202` portrait integration, `MOT-03` Aperture Descent, and `Nuvora`/`Talkyy`/`Wordloom` exhibitions unchanged.

---

## 2. Rendering Architecture & Deformation Mathematics

- **Modular Architecture**:
  - `src/motion/environment/types.ts`, `performance-policy.ts`, `material-presets.ts`
  - `src/motion/environment/simulation.ts`: Pre-allocated `Float32Array` (`48×28` desktop / `32×20` mobile) storing `[vx, vy, height]`, encoded into an `RGBA8` `Uint8Array` (`128 + v * 127`) for universal WebGL2 `LINEAR` sampling with **zero per-frame heap allocations**.
  - `src/motion/environment/pointer-controller.ts` & `chapter-controller.ts`
  - `src/motion/environment/engraved-atlas.ts` & `shaders/environment.glsl.ts`
  - `src/motion/environment/renderer.ts`: Single WebGL2 context, single `rAF` owner, `webglcontextlost`/`webglcontextrestored` handling, `visibilitychange` pause, and automatic idle `rAF` suspension when `maxEnergy < 0.002` and chapter delta `< 0.002`.
  - `src/components/environment/{ReactiveEnvironment.tsx, EnvironmentControls.tsx, ReactiveEnvironment.module.css}`
- **Physics**: Combined radial bulge `(0.09 + speed * 4.6) * falloff` + directional momentum `(dx, dy) * 13 * falloff`, 4-neighbor height diffusion, and time-step-independent exponential damping (`Math.exp(-damping * dt)`, `dt` clamped `[0.001, 0.05]`).

---

## 3. Visual Treatments & Section Evolution

1. **`BG-A` — Magnetic Carbon Surface (`uMode = 0`, Recommended Primary)**:
   - Symbol-free matte machined Carbon (`#020202` Hero → `#131414` Exhibitions) with finite-difference surface normals (`∇h`), studio rim lighting, and localized Brass (`#C7A66B`) kinetic-energy highlights on displaced ridges.
2. **`BG-B` — Architectural Contour Plane (`uMode = 1`)**:
   - `fwidth()` anti-aliased iso-contours warped around live pointer velocity/height, morphing from Hero horizon strata → Nuvora computational pathways → Talkyy intersecting signals → Wordloom editorial columns.
3. **`BG-C` — Engraved Engineering Surface (`uMode = 2`)**:
   - Same machined Carbon material with an original procedural `512×512` Canvas 2D monochrome heightmap (`engraved-atlas.ts`: React, Next.js, TypeScript, Node.js, Python, FastAPI, MongoDB, PostgreSQL, Redis) deformed physically by `uField` and excluded behind `P06` in the Hero.
- **Hero Protection (`p06Protection`)**: Radial smoothstep exclusion around `(0.5, 0.34)` in Hero preserves `P06` face, rim lighting, and `#020202` studio black boundaries.

---

## 4. Desktop, Mobile, Reduced Motion & Licensing

- **Desktop (`Full`)**: `DPR <= 1.75`, `48×28` grid, fine-pointer velocity deformation, `rAF` idle sleep.
- **Mobile (`Adaptive`)**: `DPR <= 1.25`, `32×20` grid, no fake cursor; gentle passive scroll-velocity impulse only (`never blocks touch scrolling`).
- **Reduced Motion & Fallback**: `<canvas>` omitted when `mode === "reduced"` (zero WebGL context creation), falling back to clean `#020202 → #131414` Carbon CSS.
- **Source & Licensing**: 100% original TypeScript, GLSL, and procedural Canvas 2D atlas implementations; `0` external runtime dependencies; `0` third-party icon downloads.

---

## 5. Measured Performance, Verification & Limitations

- **Source Footprint**: `11` environment files total `47,646` bytes raw (`12.33 KB` gzipped level-9 prior to minification).
- **Executed Checks**:
  - `pnpm format:check` — exit `0`
  - `pnpm typecheck` — exit `0`
  - `pnpm lint` — exit `0` (`0` errors, `0` warnings)
  - `pnpm test` — exit `0` (`11` files, `36/36` unit tests passed, including `tests/unit/reactive-environment.test.ts`)
  - `pnpm build` — exit `0` (`12/12` static routes built)
  - `pnpm test:e2e` — exit `0` (`29/29` Playwright tests passed in `31.8s`, verifying `BG-A`/`BG-B`/`BG-C`/`Off` switching without scroll loss, `Tune` telemetry, `MOT-03`, `0` overflow, and `0` axe violations)
  - Original asset SHA-256 unchanged: `m02-hr.svg` (`E2DD46E8...C01F`) and `p06-hero-original.png` (`E53E1DE4...50B0`).
- **Rejected**: `RGBA32F` float field texture (replaced with `RGBA8` so `LINEAR` filtering works across all WebGL2 GPUs without float-linear extensions).
- **Recommended Final Treatment**: **`BG-A` (Magnetic Carbon Surface)** for production, with **`BG-B`** as an editorial alternative.
- **Limitations**: Verified in headless Chromium; physical GPU/mobile frame pacing (Galaxy F15, Apple Safari) requires real-device testing.
