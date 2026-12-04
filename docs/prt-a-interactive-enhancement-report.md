# PRT-A — Interactive Cinematic Hero Enhancement Report

**Status**: **PASS** (Pantograph clearance refinement, nested transform ownership, 2.5D pointer depth, tactile interactions, and verification complete; awaiting human creative review)  
**Branch**: `prt-a-cinematic-hero` (checkpoint `30680f3` preserved)  
**Prototype URL**: `/prototype/hero`  
**Date**: 2026-12-04

---

## 1. Reference-Inspired Improvements Implemented

- **Spatial Continuity & Depth (`umohsg.com` / `manoj-kumar.dev`)**: Added restrained 2.5D pointer-responsive depth layers (`±8px`/`±5px` portrait vs `∓4px` wordmark) and prepared dedicated `data-scroll-layer` wrappers + isolated `ScrollTrigger` registration (`src/motion/scroll-trigger.ts`) for `MOT-03` Aperture Descent.
- **Tactile Instrument Feedback (`umohsg.com`)**: Added magnetic inner displacement (`±6px`) on `Explore Work` (keeping the `<a>` hit target stationary), Brass hairline reveal (`scaleX: 0 → 1`) + title nudge (`+4px`) on `01 Nuvora` / `02 Talkyy` / `03 Wordloom`, and a restrained contextual `VIEW →` pointer pill (`pointer-coarse: hidden`, native cursor preserved).

---

## 2. Before / After Animation Changes

- **Identity Pantograph Clearance (`src/lib/hero-identity.ts`)**:
  - *Before*: `hardikCompression` started at `0.22` while `emergingOpacity` reached `1.0` at `e = 0.36`, causing visible letterform overlap during mid-expansion.
  - *After*: Anchor separation uses `easeInOutCubic(e)`, spacing opens ahead via `easeOutCubic(e)` from `0.76`/`0.78 → 1.0`, and `emergingOpacity` uses `smoothstep((e - 0.32) / 0.40)`—verified in unit tests for zero adjacent glyph overlap across `e ∈ [0.40, 1.0]`.
- **Editorial Choreography**: Replaced the single-block lower fade with staggered line reveals (`data-hero-role` → `meta` → `statement`, `55ms`), `actions` (`50ms`), and `Selected Index` rows (`60ms`).
- **Portrait Preservation**: Preserved the `opacity: 0 → 1`, `scale: 1.035 → 1`, `y: 8 → 0` emergence, `#020202` studio black integration, and stationary 4-edge CSS mask unchanged.

---

## 3. Pointer, CTA & Ownership Architecture

- **Nested Transform Ownership**:
  - `Portrait`: `portraitFrame` (static/vignette) → `depthLayer` (`pointer quickTo x/y`) → `scrollLayer` (`MOT-03` reserved) → `portraitAperture` (stationary mask) → `img` (entrance `opacity/scale/y`).
  - `Wordmark`: `wordmarkSlot` → `depthLayer` (`pointer quickTo x`) → `scrollLayer` (`MOT-03` reserved) → `IdentityWordmark` (pantograph entrance).
- **Fine-Pointer Gating**: 2.5D depth (`0.55s`, `power3.out`, neutral `(0, 0)` reset on `pointerleave`), magnetic `Explore Work` (`±6px`, `0.35s`), and `ContextualPointerPill` activate **only** on desktop `full` mode with `(hover: hover) and (pointer: fine)`—disabled on touch, `adaptive`, and `reduced` modes, with `:active` pressed feedback preserved for touch.

---

## 4. Experimental Effects Retained vs. Rejected

- **Retained**: `2.5D` pointer depth, magnetic `Explore Work` inner span, animated Brass hairline + title nudge on Project Index, and restrained `VIEW →` contextual pill on index hover.
- **Rejected**: Ambient Brass radial gradient over `#020202` (rejected to prevent lifting `#020202` studio black and exposing `P06` edges), `cursor: none`, blocking preloaders, `Lenis`, and `Three.js`.

---

## 5. Verification, Performance & Reusable `PRT-B` Recommendations

- **Executed Checks**: `pnpm format:check` (`0`), `pnpm typecheck` (`0`), `pnpm lint` (`0` errors, `0` warnings), `pnpm test` (`10` files, `32/32` passed), `pnpm build` (`0`, `12/12` static routes), `pnpm test:e2e` (`28/28` passed in `22.5s`, including pointer depth/magnetic/pill E2E and `0` axe violations).
- **Asset Integrity**: `m02-hr.svg` (`E2DD46E8...C01F`) and `p06-hero-original.png` (`E53E1DE4...50B0`) unchanged; `P06` WebP derivatives remain `65.39 KB` desktop / `26.93 KB` mobile.
- **Limitations**: Headless Chromium verification only; physical mobile devices and Apple Safari remain unverified.
- **Recommended for `PRT-B`**: Reuse `ensureScrollTriggerRegistered()` (`src/motion/scroll-trigger.ts`), nested `data-scroll-layer` wrappers (`MOT-03` Aperture Descent), `gsap.quickTo` pointer/magnetic helpers, and `ContextualPointerPill` for `Nuvora`, `Talkyy`, and `Wordloom` exhibitions.
