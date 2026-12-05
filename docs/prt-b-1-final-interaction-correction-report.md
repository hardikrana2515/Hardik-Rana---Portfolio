# PRT-B.1 — Final Magnetic Carbon Material & Interaction Correction Report

**Status**: **PASS** (Stationary portrait & wordmark verified, compact convex bulge & directional Brass specular implemented; awaiting human creative review)  
**Branch**: `prt-b-1-reactive-environment` (checkpoint `2a4395a` preserved)  
**Prototype URL**: `/prototype/hero` (`robots: { index: false, follow: false }`)  
**Date**: 2026-12-04

---

## 1. Removed Pointer-Parallax Behavior & Unused Code

- **Hero Anchors Stationary**: Removed mouse-driven 2.5D pointer parallax (`pX`, `pY`, `wX`, `onHeroMove`, `onHeroLeave`) from `HeroMotionController.tsx`, removed `[data-depth-layer]` wrappers from `HeroPortrait.tsx` and `HeroSection.tsx`, and removed `.depthLayer` CSS from `HeroSection.module.css`.
- **Preserved**: `M02 → HARDIK RANA` entrance, `P06` opacity reveal, `MOT-03` scroll-driven Aperture Descent (`[data-scroll-layer]`), `Explore Work` magnetic CTA inner span, and `ContextualPointerPill` (`VIEW`).

---

## 2. Refined Convex Bulge Geometry (`simulation.ts`, `types.ts`)

- **Compact Radius**: Reduced `MAGNETIC_CARBON_DEFAULTS.radius` by ~31% (`0.21` → **`0.145`**), with `intensity: 1.0` and `recovery: 1.05`.
- **Gaussian Convex Profile**: Replaced broad smoothstep with `Math.exp(-3.6 * rNorm * rNorm) * (1 - rNorm)`, directional velocity elongation (`stretch = 1 + min(0.45, speed * 9)`), and strictly non-negative membrane height `[0, 1]`—preventing central black holes, floating droplets, or oversized blobs.

---

## 3. Directional Metallic Brass Reflection (`shaders/environment.glsl.ts`)

- **Removed Broad Spotlight Wash**: Eliminated the uniform `smoothstep(0.05, 0.34, slope) * 0.52` shading that caused a diffuse brown spotlight.
- **Curvature-Locked Specular**:
  - Computes 3D normal `normalize(vec3(-dx * 3.6, -dy * 3.6, 1.0))` against key light `normalize(vec3(-0.42, -0.58, 0.70))`.
  - Combines narrow Blinn-Phong specular (`pow(dot(N, H), 76.0)`) with directional light-facing curvature (`pow(max(dot(normXY, normalize(lightDir.xy)), 0.0), 2.4) * smoothstep(0.05, 0.30, slope)`), lighting only the light-facing ridge curvature in `#C7A66B` → `#D8BC87` and leaving the shadow side near-black.
  - Gated by `smoothstep(0.02, 0.24, energy)` so resting state returns cleanly to `#010101`–`#020202` Hero / `#050606` Exhibitions.

---

## 4. Portrait Integration & Verification

- **P06 Integration**: Smooth radial `p06Mask` (`smoothstep(0.22, 0.54, length(p06Delta))`) ensures moving highlights near `P06` fade imperceptibly with zero rectangular mask edges.
- **Executed Checks**:
  - `pnpm format:check` — exit `0`
  - `pnpm typecheck` — exit `0`
  - `pnpm lint` — exit `0` (`0` errors, `0` warnings)
  - `pnpm test` — exit `0` (`11` test files, `36/36` unit tests passed, including non-negative convex heightfield assertion in `tests/unit/reactive-environment.test.ts`)
  - `pnpm build` — exit `0` (`12/12` static routes built)
  - `pnpm exec playwright test --workers=2` — exit `0` (`29/29` Playwright tests passed in `45.5s`, verifying `portraitTransform === "none"`, `wordmarkTransform === "none"`, `[data-depth-layer]` count `0`, `MOT-03` scroll opacity, `0` overflow, and `0` axe violations)
  - Original asset SHA-256 unchanged: `m02-hr.svg` (`E2DD46E8...C01F`) and `p06-hero-original.png` (`E53E1DE4...50B0`).
- **Limitations**: Verified in headless Chromium (SwiftShader software WebGL2); physical GPU/mobile frame pacing (Galaxy F15, Apple Safari) requires real-device testing.
