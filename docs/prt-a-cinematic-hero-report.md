# PRT-A — Complete Cinematic Hero Prototype Report

**Status**: **PASS** (Integrated `/prototype/hero` cinematic hero, P06 derivatives, `MOT-01`/`MOT-02` choreography, and automated verification complete; awaiting human creative and engineering approval)  
**Branch**: `prt-a-cinematic-hero` (branched from `prt-01e-2-spine-separation` @ `7296eca`)  
**Prototype URL**: `/prototype/hero` (`robots: { index: false, follow: false }`)  
**Date**: 2026-12-04

---

## 1. Executive Summary

- Delivered the consolidated **PRT-A** Industrial Cinema hero prototype at `/prototype/hero`, unifying **PRT-01E.3**, **PRT-01E.4**, **PRT-01F**, **PRT-02**, and **PRT-03** into one server-first, accessible composition.
- Implemented the single coordinated GSAP master timeline (`HeroMotionController.tsx`) driving **MOT-01** (`M02` rest → `DEC-01` handoff → shared spine release → `R01 → R02` coordinate interpolation → 8-glyph aperture emergence → `WM04-I01`/`FM01` lock) and **MOT-02** (synchronized `P06` portrait aperture, opacity, and depth resolution).
- Generated optimized `P06` WebP derivatives (`65.39 KB` desktop `1122x1402`, `26.93 KB` mobile `768x960`) without modifying `assets-staging/photography/p06-hero-original.png`.

---

## 2. Implemented Creative & Motion Requirements

- **Industrial Cinema (`CD-1.0` / `AS-01–15`)**: Carbon (`#131414`), Ivory (`#E6E0D4`), and Brass (`#C7A66B`) palette; Archivo Variable + IBM Plex Sans/Mono; asymmetric editorial composition; zero generic templates, cards, gradients, or crossfades.
- **Persistent Anchors & Identity**: `H-01` (with Brass crossbar `#C7A66B`) and surname `R-02` (`R01 → R02` refinement) remain continuous physical anchors from `S0` through `S3`.
- **Accessibility & Motion Modes (`RM-1.0`)**:
  - **Full Cinematic** (`1.60s` desktop), **Adaptive Cinematic** (`1.20s` mobile/tablet `<1024px`), and **Reduced Motion** (immediate `100%` resolution).
  - Intro plays once per session (`sessionStorage`), resolves immediately on direct `#hash` navigation or user interaction (`wheel`, `touchstart`, `Tab`/`Escape`/`Enter`), and renders the complete accessible static hero without JS.

---

## 3. Selected Transformation Techniques & Handoff Findings

- **Technique**: **`MOTEXP-03` (Hybrid GSAP + Controlled Coordinate Interpolation)** without eager `MorphSVGPlugin`, `Flip`, or `DrawSVGPlugin` imports in the hero bundle.
- **Synchronized `S0 → S1` Handoff**: `S0` (`M02_SOURCE` with Carbon-painted counter) renders at `t = 0` inside the unified SVG `viewBox` (`anchors.m02OriginX/Y`) and switches cleanly at `m02HoldEnd` (`0.25s` desktop / `0.18s` mobile) to `S1` (`DEC-01`) with zero scale jump and zero opacity crossfade.
- **Remaining 8 Glyphs (`A-01`, `R-01`, `D-01`, `I-01`, `K-01`, `A-02`, `N-01`, `A-03`)**: Revealed via per-instance `<clipPath>` horizontal aperture rects paired with short directional `x`-wake glides (`-18..-26u` from `H-01`, `+18..+24u` from `R-02`) and tight staggers (`staggerRatio` `0.00–0.36`), preserving counter integrity (`evenodd`) and zero font/glyph stretching.

---

## 4. Portrait Synchronization (`MOT-02`) & Composition Decisions

- **Portrait Integration**: `P06` (`1122x1402` desktop WebP `65.39 KB`, `768x960` mobile WebP `26.93 KB`) uses an `inset()` horizontal aperture reveal (`44%` -> `0%` desktop, `18%` -> `0%` mobile), `scale` `1.04 → 1.0` (`1.02 → 1.0` mobile), and a bottom `#131414` gradient transition over the dark jacket only, leaving the rim-lit face and eye completely unobstructed.
- **Desktop (`>= 1024px`)**: Centered-editorial `P06` portrait with `WM04-I01` (`997x116`, `-0.4%` optical alignment shift) spanning the lower dark jacket band, paired below with a 2-column editorial band (`HeroTypography` + `HeroActions` on left, `HeroProjectIndex` `01 Nuvora` / `02 Talkyy` / `03 Wordloom` on right).
- **Mobile (`< 640px`) & Threshold Resolution**: Switched at **`640px` viewport** (aligning `< 560px` content width) to **`FM01`** (`540x258`, `lineGap = 26`, `0%` optical offset) so mobile cap height stays editorial (`~62–84px`) without shrinking desktop layout.

---

## 5. Timing, Accessibility & Performance Results

- **Timing Contracts**: Desktop `HERO_TIMING_DESKTOP` (`1.60s`: `0–0.25s` M02 hold, `0.25–0.45s` spine release, `0.40–1.25s` expansion, `0.30–1.35s` portrait, `1.00–1.50s` supporting type, `1.30–1.60s` actions); Mobile `HERO_TIMING_MOBILE` (`1.20s`).
- **Accessibility**: `@axe-core/playwright` reported `0` violations on both `1440x900` desktop and `390x844` mobile; single `aria-label="HARDIK RANA"` on wordmark SVG; `>= 44px` interactive targets; `/resume.pdf` verified HTTP `200`.
- **Media & Asset Integrity**:
  - `public/media/hero/p06-hero-desktop.webp`: `65.39 KB` (budget `<= 350 KB`)
  - `public/media/hero/p06-hero-mobile.webp`: `26.93 KB` (budget `<= 180 KB`)
  - `assets-staging/brand/m02-hr.svg` SHA-256 unchanged: `E2DD46E80E809C8ECDBE6136971E43AEB3813D9541F0FCC5B86B8E62D31EC01F`
  - `assets-staging/photography/p06-hero-original.png` SHA-256 unchanged: `E53E1DE40F5C4296B3B37FE5C3F8932C17592BA4F7D181A9D65661AC857450B0`

---

## 6. Executed Verification Commands

- `pnpm format:check` — exit `0`
- `pnpm typecheck` — exit `0`
- `pnpm lint` — exit `0` (`0` errors, `1` `react-hooks/exhaustive-deps` warning in `HeroMotionController.tsx`)
- `pnpm test` — exit `0` (`10` test files, `31/31` tests passed)
- `pnpm build` — exit `0` (`12/12` static routes built)
- `pnpm test:e2e` — exit `0` (`27/27` Playwright tests passed in `16.7s`, including `0` overflow across `320px–1920px`, scrubbed `0%/25%/50%/100%` frame assertions, reduced motion, direct anchor, session replay, and axe scans)

---

## 7. Self-Audit, Limitations & Files

- **Diagnostic Self-Audit (non-authoritative; human approval mandatory)**:
  - Visual craft (`>=85` target): `89/100` (strong Carbon & Brass restraint, unobstructed rim-lit P06 face, exact WM04/FM01 geometry).
  - Motion continuity (`>=90` target): `91/100` (continuous `S0→S1→S2→S3` anchor ownership, synchronized portrait aperture, zero crossfades).
  - Critical violations: `0` observed.
- **Limitations**: Automated headless Chromium verification only; physical mobile devices (Galaxy F15) and Apple Safari remain unverified here. Full `MOT-03` Aperture Descent scroll-link and Nuvora/Talkyy/Wordloom exhibitions belong to `PRT-B` / `PRT-C`.
- **Files Created / Modified**:
  - `src/lib/hero-identity.ts`
  - `src/components/hero/{HeroActions,HeroHeader,HeroMotionController,HeroPortrait,HeroProjectIndex,HeroSection,HeroTypography,IdentityWordmark}.tsx`
  - `src/components/hero/HeroSection.module.css`
  - `src/components/prototype/HeroPrototypeHarness.tsx`
  - `src/app/prototype/hero/{page.tsx,page.module.css}`
  - `src/styles/accessibility.css` (`.sr-only`)
  - `public/media/hero/{p06-hero-desktop.webp,p06-hero-mobile.webp}` & `public/resume.pdf`
  - `tests/unit/hero-identity.test.ts` & `tests/e2e/hero.spec.ts`
  - `docs/prt-a-cinematic-hero-report.md`
- **Git**: Branch `prt-a-cinematic-hero` (from `prt-01e-2-spine-separation` @ `7296eca`), uncommitted `PRT-A` changes ready for human review.
