# PRT-A — Cinematic Hero Motion Redirection Report

**Status**: **PASS** (Revised continuous wordmark expansion, pure opacity/depth P06 portrait reveal, and pre-paint flash guard verified; awaiting human creative review)  
**Branch**: `prt-a-cinematic-hero` (from `prt-01e-2-spine-separation` @ `7296eca`)  
**Prototype URL**: `/prototype/hero`  
**Date**: 2026-12-04

---

## 1. Root Causes of Rejected Playback

1. **Fragmented Wordmark Appearance**: The prior per-glyph `<clipPath>` rects sat at each letter's destination `(x, y)` with only a `18–26`-unit horizontal offset, causing eight sliced letter fragments to appear at their final positions instead of expanding out of the `HR` identity.
2. **Unwanted Portrait Horizontal Wipe**: Animating `clip-path: inset(0% 44% 0% 44%) → inset(0% 0% 0% 0%)` on `HeroPortrait` produced a left-to-right/curtain-style horizontal reveal rather than emerging uniformly from darkness.
3. **Initial-Frame Flash**: Running timeline initialization after first paint allowed the static SSR `HARDIK RANA` wordmark and portrait to flash briefly before resetting to `S0` (`M02`).

---

## 2. Revised Wordmark Transformation (`MOT-01`)

- Removed all `<clipPath>` slicing from `IdentityWordmark.tsx`; every letterform remains a crisp, intact vector path (`<g data-glyph-motion>`).
- **Continuous Anchor Motion**: At `m02HoldEnd` (`0.18s` desktop / `0.14s` mobile), `S0 → S1` hands off cleanly to `H-01` (owning the `#C7A66B` Brass crossbar) and `R-02` (`R01 → R02` lower-stem coordinate interpolation). Both anchors accelerate out of the shared spine (`power2.in`) and glide continuously (`power3.out`) into their final `WM04-I01` / `FM01` positions with zero intermediate pause.
- **Anchor-Relative Emergence**: The remaining 8 glyphs (`A-01`, `R-01`, `D-01`, `I-01`, `K-01` trailing `H-01`'s wake; `A-02`, `N-01`, `A-03` trailing `R-02`'s wake) originate near their expanding anchor (`deltaXFromOrigin` `-68` to `-225` SVG units) and glide smoothly (`power3.out`) into place while fading cleanly (`opacity: 0 → 1` over the first `42%` of travel).

---

## 3. Corrected Portrait Emergence (`MOT-02`)

- Removed all `clip-path` / `will-change: clip-path` animation from `HeroPortrait`, `HeroSection.module.css`, and `HeroMotionController.tsx`.
- Implemented simultaneous emergence from darkness centered on the portrait focal point (`transform-origin: 45% 28%`):
  - **Desktop (`full`)**: `opacity: 0 → 1`, `scale: 1.035 → 1`, `translateY: 8px → 0`, `translateX: 0`, `ease: "power2.out"` (`0.25s → 1.45s`).
  - **Mobile (`adaptive`)**: `opacity: 0 → 1`, `scale: 1.015 → 1`, `translateY: 4px → 0`, `translateX: 0`, `ease: "power2.out"` (`0.18s → 1.05s`).

---

## 4. Pre-Paint Flash Resolution & Revised Timing

- **Pre-Paint Guard**: Added a lightweight inline `<script>` (`PREPAINT_INTRO_GUARD`) in `HeroSection.tsx` that sets `html[data-hero-intro-pending="true"]` before first paint *only* on fresh eligible visits (not Reduced Motion, no `#hash`, no `sessionStorage` intro flag). CSS hides `[data-wordmark-active]`, portrait, and supporting text while showing `[data-m02-rest]` until `HeroMotionController` takes over and removes the attribute. Complete static SSR/no-JS fallback remains intact.
- **Revised Timing**:
  - **Desktop (`1.65s`)**: `0–0.18s` M02 hold, `0.18–0.55s` spine release, `0.30–1.35s` wordmark expansion, `0.25–1.45s` portrait emergence, `1.05–1.55s` supporting typography, `1.25–1.65s` actions & index.
  - **Mobile (`1.20s`)**: `0–0.14s` M02 hold, `0.14–0.42s` spine release, `0.22–0.92s` expansion, `0.18–1.05s` portrait, `0.75–1.08s` typography, `0.90–1.20s` actions & index.

---

## 5. Verification Results & Limitations

- `pnpm format:check` — exit `0`
- `pnpm typecheck` — exit `0`
- `pnpm lint` — exit `0` (`0` errors, `0` warnings — `exhaustive-deps` resolved cleanly via `onStateChangeRef` & `scrubProgressRef`)
- `pnpm test` — exit `0` (`10` files, `31/31` unit tests passed)
- `pnpm build` — exit `0` (`12/12` static routes built)
- `pnpm test:e2e` — exit `0` (`27/27` Playwright tests passed in `15.1s`, verifying intact glyph motion, `clipPath === "none"` on `HeroPortrait`, `0` overflow across `320px–1920px`, reduced motion, direct anchor, session replay, and `0` axe violations)
- Original asset SHA-256 unchanged: `m02-hr.svg` (`E2DD46E8...C01F`) and `p06-hero-original.png` (`E53E1DE4...50B0`).
- **Remaining Limitations**: Automated headless Chromium verification only; physical-device playback (Galaxy F15) and Apple Safari remain unverified here. Human creative review of the updated screen recording is required.
