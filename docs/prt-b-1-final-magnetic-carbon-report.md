# PRT-B.1 — Final Magnetic Carbon Refinement & Cleanup Report

**Status**: **PASS** (Single `BG-A` Magnetic Carbon surface, seamless near-black `P06` integration, refined Brass specular, and full cleanup verified; awaiting human creative review)  
**Branch**: `prt-b-1-reactive-environment` (3-treatment checkpoint preserved at `fe6905b`)  
**Prototype URL**: `/prototype/hero` (`robots: { index: false, follow: false }`)  
**Date**: 2026-12-04

---

## 1. Final Background Color & Portrait Boundary Integration

- **P06 Edge Sampling**: Boundary pixels of `p06-hero-desktop.webp` measured `#010101`–`#020202` (`rgb(2,2,2)` top/left, `rgb(1,1,1)` right/corners).
- **Unified Near-Black Environment**:
  - WebGL2 fragment shader (`src/motion/environment/shaders/environment.glsl.ts`) now sets `colHeroBlack = vec3(0.0059)` (`~#010101–#020202`) in Hero, transitioning smoothly to `colNearBlack = #050606` across `Nuvora → Talkyy → Wordloom`.
  - CSS fallback (`src/app/prototype/hero/page.module.css`) and `HeroSection.module.css` (`.portraitFrame::after` `#010101` vignette + stationary 4-edge mask) match the WebGL2 resting color identically, eliminating visible rectangular boundaries.
  - Smooth radial `p06Mask` (`smoothstep(0.20, 0.50, ...)`) protects `P06`'s face and rim lighting with zero visible mask edges.

---

## 2. Brass Material Reflection Refinement

- Replaced broad low-exponent shading with a crisp metallic Brass (`#C7A66B`) ridge specular (`pow(dot(N, H), 44.0) * 0.85 + smoothstep(0.05, 0.34, slope) * 0.52`) gated by kinetic energy (`smoothstep(0.015, 0.26, energy) * 0.42`).
- At rest (`energy = 0`), the surface remains composed near-black (`#010101`–`#020202` Hero / `#050606` Exhibitions); pointer movement creates physical bulge & directional momentum whose displaced ridges catch a refined Brass shine before settling back to near-black.

---

## 3. Removed Themes, Controls & Unused Code

- **Deleted**:
  - `src/motion/environment/engraved-atlas.ts` (`BG-C` heightmap generator)
  - `src/motion/environment/material-presets.ts` (`BG-A/B/C` preset map)
  - `src/components/environment/EnvironmentControls.tsx` (theme selector, `Tune` drawer, sliders, live telemetry readout)
  - `src/components/environment/EngineeringFieldCanvas.tsx` (superseded plus-sign canvas)
- **Removed from Shader / Renderer**: `uMode` shader branches, `BG-B` contour logic, `BG-C` engraved sampling, `uEngravedTex` texture allocation, `uVisibility`/`uBrass` comparison uniforms, and `.controlsDock`/`.drawer` CSS.
- *(All removed experiments remain recoverable in Git checkpoint `fe6905b`.)*

---

## 4. Before / After Implementation Size

- **Before (`3` treatments + controls)**: `11` files · `47,646` bytes raw · **`12.33 KB` gzipped**
- **After (single `BG-A` Magnetic Carbon)**: `8` files · `26,028` bytes raw · **`7.47 KB` gzipped** (**`-39.4%` size reduction**, `0` external dependencies)

---

## 5. Verification Results & Limitations

- `pnpm format:check` — exit `0`
- `pnpm typecheck` — exit `0`
- `pnpm lint` — exit `0` (`0` errors, `0` warnings)
- `pnpm test` — exit `0` (`11` test files, `36/36` unit tests passed, including `tests/unit/reactive-environment.test.ts`)
- `pnpm build` — exit `0` (`12/12` static routes built)
- `pnpm exec playwright test --workers=2` — exit `0` (`29/29` Playwright tests passed in `26.2s`, verifying single WebGL2 Magnetic Carbon canvas, zero comparison controls, `320x568`–`1920x1080` `0` overflow, `MOT-03`, `Nuvora`/`Talkyy`/`Wordloom`, Reduced Motion omission, and `0` axe violations)
- Original asset SHA-256 unchanged: `m02-hr.svg` (`E2DD46E8...C01F`) and `p06-hero-original.png` (`E53E1DE4...50B0`).
- **Limitations**: Verified in headless Chromium; physical mobile GPU pacing (Galaxy F15) and Apple Safari remain unverified here.
