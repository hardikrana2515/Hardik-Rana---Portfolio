# PRT-B — Experience-Level Creative Evolution & Cinematic Project Exhibitions Report

**Status**: **PASS** (Continuous Hero → Engineering Field → Aperture Descent → Nuvora / Talkyy / Wordloom exhibitions complete & verified; awaiting human creative review)  
**Branch**: `prt-b-cinematic-exhibitions` (branched from `prt-a-cinematic-hero` @ `f0d0c8c`)  
**Prototype URL**: `/prototype/hero` (`robots: { index: false, follow: false }`)  
**Date**: 2026-12-04

---

## 1. Creative Mechanism & Reference-Inspired Decisions

- **The Engineering Field (`src/components/environment/EngineeringFieldCanvas.tsx`)**:
  - Inspired by `umohsg.com`'s continuous spatial canvas without copying its Three.js particle sculpture or blocking preloader.
  - Pure Canvas 2D (`0 KB` extra dependencies) rendering an orthographic lattice of architectural cross-ticks (`+`) and structural vectors that **morph smoothly per active chapter** (`hero` peripheral calibration → `nuvora` vertical token-flow columns → `talkyy` opposing signal waves & resonance arc → `wordloom` editorial baseline rules), masked out around `P06` in the hero so `#020202` portrait integration remains untouched.
  - Independently disableable (`Field: On / Off`), omitted in `reduced` mode, and paused when `document.visibilityState !== "visible"`.
- **Mechanical Chapter Index (`src/components/environment/ChapterProgressRail.tsx`)**:
  - Desktop-only (`>= 1024px`) right-edge precision progress rail (`00 Hero`, `01 Nuvora`, `02 Talkyy`, `03 Wordloom`) per `MOT-04`.

---

## 2. Hero-to-Project Continuity (`MOT-03` Aperture Descent)

- Implemented scrubbed `ScrollTrigger` (`scrub: 0.25` desktop, `0.15` mobile, native scroll preserved, no pinning) on independent `data-scroll-layer` wrappers in `HeroMotionController.tsx`:
  - `portraitScroll`: `scale: 1 → 0.94`, `opacity: 1 → 0.35`, `y: 0 → -50px` (`-24px` mobile).
  - `wordmarkScroll`: `scale: 1 → 0.92`, `y: 0 → -32px` (`-16px` mobile).

---

## 3. Three Distinct Project Exhibitions (`src/components/exhibitions/`)

1. **Nuvora — Intelligence Unfold (`NuvoraExhibition.tsx`, `MOT-07` / `MOT-10` / `MOT-11`)**:
   - Asymmetric layered desktop (`14.12 KB`) + mobile (`19.78 KB`) + analytics (`34.98 KB`) media switcher paired with an interactive 6-stage `RequestState` lifecycle trace (`INITIATED → QUOTA_RESERVED → TURN_PERSISTED → PROVIDER_IN_FLIGHT → PROVIDER_SUCCEEDED → COMPLETED`).
2. **Talkyy — Connection Resolution (`TalkyyExhibition.tsx`, `MOT-08` / `MOT-12`)**:
   - Opposing split-plane convergence (`x: ±44px → 0` via `ScrollTrigger`) using `talkyy-office-banner.webp` (`45.3 KB`) & `talkyy-horizontal-clean.webp` (`40.5 KB`), paired with a 4-event Socket.IO / WebRTC Signal Trace (`Message`, `Typing`, `Read Receipt`, `Call Signaling`).
3. **Wordloom — Editorial Resolution (`WordloomExhibition.tsx`, `MOT-09`)**:
   - Architectural broadsheet layout with `Discover` (`PAGE_SIZE = 9`) / `Create` (`notes.routes.js` + Cloudinary) / `Publish` (`JWT` auth) stage explorer and `wordloom-ribbon-quill.webp` (`20.08 KB`) / `wordloom-logo.webp` (`28.59 KB`).

---

## 4. Rejected Experiments, Verification & Limitations

- **Rejected**: `Three.js` particle scene, `Lenis` smooth scroll, blocking preloaders, and generic card grids (all rejected per `CD-1.0`, `MOT-1.0`, and `<= 200 KB` JS budget).
- **Verification**:
  - `pnpm format:check` — exit `0`
  - `pnpm typecheck` — exit `0`
  - `pnpm lint` — exit `0` (`0` errors, `0` warnings)
  - `pnpm test` — exit `0` (`10` files, `32/32` unit tests passed)
  - `pnpm build` — exit `0` (`12/12` static routes built)
  - `pnpm test:e2e` — exit `0` (`29/29` Playwright tests passed in `29.5s`, including `Engineering Field`, `ChapterProgressRail`, `MOT-03`, `Nuvora`/`Talkyy`/`Wordloom` interactive controls, `0` overflow, and `0` axe violations)
  - Original asset SHA-256 unchanged: `m02-hr.svg` (`E2DD46E8...C01F`) and `p06-hero-original.png` (`E53E1DE4...50B0`).
- **Remaining Limitations**: Headless Chromium verification only; physical mobile devices (Galaxy F15) and Apple Safari remain unverified. Capabilities, Services, About, Education, and Contact sections belong to `PRT-C` / `PRT-D`.
