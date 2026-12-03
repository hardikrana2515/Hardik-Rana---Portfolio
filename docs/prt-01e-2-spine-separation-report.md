# PRT-01E.2 — Shared Spine Separation & R01-to-R02 Interpolation Report

**Status**: **PASS** (Isolated motion experiments & verification complete; awaiting human approval)  
**Branch**: `prt-01e-2-spine-separation` (branched from `prt-01e-1-decomposition` @ `57cfc78`)  
**Date**: 2026-12-03

---

## 1. Executive Summary

- Implemented and compared **MOTEXP-01** (controlled coordinate interpolation), **MOTEXP-02** (dynamically loaded GSAP `MorphSVGPlugin`), and **MOTEXP-03** (hybrid GSAP timeline + controlled coordinate interpolation) at `/prototype/identity/spine-separation`.
- **Recommended Motion Technique**: **`MOTEXP-03` (Hybrid GSAP)** with **`B-delayed` (`20%–85%`)** R-refinement timing and **`S0 → S1` synchronized handoff** (`precision` `power2.out` / `650ms` diagnostic baseline).

---

## 2. Original Identity & Approved Geometry Integrity

- `assets-staging/brand/m02-hr.svg` untouched (`E2DD46E80E809C8ECDBE6136971E43AEB3813D9541F0FCC5B86B8E62D31EC01F`).
- Approved `H01`, `R01`, `R02`, `WM04-I01`, `FM01`, and all prior laboratories preserved unchanged.

---

## 3. `S0` / `S1` / `S2` State Definitions

- **`S0` (Authoritative Rest)**: Original `M02` (`DEC-03 State A`), `hX=73`, `rX=134`, `rInnerX=31`.
- **`S1` (Transformable Fused)**: `DEC-01` (`H01` @ `(73,37)` + `R01_NORMALIZED_OUTER` @ `(134,37)`).
- **`S2` (Independent H/R)**: `H01` @ `(44,37)`, `R02` @ `(163,37)` (`36`-unit separation, `rInnerX=22`).

---

## 4. Actual Geometry Handoff Findings (`S0 → S1`)

- **Synchronized Handoff (`progress === 0` renders `S0`, `progress > 0` activates `S1`)**: Preserves **EXACT** `0`-diff original M02 at rest (`0%`) while initiating `DEC-01` movement on the first motion frame without any opacity crossfade.
- **Direct Handoff (`S1` at `0%`)**: Exposes `DEC-01` double-painted AA edge differences along `x=134`/`x=156` at rest on fractional/small widths (established in `PRT-01E.1`).

---

## 5–8. Technique Implementations & Comparison

- **`MOTEXP-01` (Controlled Coordinate)**: `buildInterpolatedROuterPath(rProgress)` interpolates only `H${31 - 9 * rProgress}` in `L31 64 H31 V116 H0 Z`. Zero bowl/counter/leg drift; exact `R02` endpoint.
- **`MOTEXP-02` (`MorphSVGPlugin`)**: Dynamically imported only inside `SpineSeparationLab.tsx` when selected. Converts path to cubic segments (`C`), introducing unnecessary resampling of stationary bowl/leg contours.
- **`MOTEXP-03` (Hybrid GSAP)**: Uses `gsap.timeline({ paused: true })` for `H-01`/`R-02` translation, easing, and playback control, paired with `buildInterpolatedROuterPath` for exact lower-stem refinement.

---

## 9. Shared Spine Release Timing

- Evaluated `A-simultaneous` (`0–100%`), `B-delayed` (`20–85%`), and `C-early` (`0–65%`).
- **`B-delayed` (`20–85%`)** preserves the authentic M02 lower crotch during initial spine release (`0–20%`) and resolves cleanly to `R02` before separation finishes (`85–100%`).

---

## 10–12. `R01→R02`, Brass Crossbar & Counter Continuity

- **R01→R02**: `computeRInnerStemX` verified monotonic (`31 → 28.75 → 26.5 → 24.25 → 22`); endpoint matches `R02_SPEC.outerPath` identically.
- **Brass Crossbar**: Locked inside `H-01` parent `<g>` (`x=22, y=46, 39x22, #C7A66B`), invariant across all 11 scrubbed progress samples (`0%`–`100%`).
- **Counter**: Supports both Painted (`#131414`) and Transparent Compound (`evenodd`, CCW) modes without collapse or inversion.

---

## 13–14. Actual Browser-Rendered Frame Results & Raster Classifications

- Playwright verified `0%, 1%, 2%, 5%, 10%, 25%, 50%, 75%, 90%, 99%, 100%` scrubbed frames (`0` errors), live DOM SVG screenshots (`S0` vs `S1` direct), and `0` horizontal overflow on `1440px` desktop and `390px` mobile.
- Raster classifications at `0%` match `PRT-01E.1`: `S0` is `EXACT` (`0` diff); `S1` (`DEC-01`) is `AA-ONLY` at `96px–360px` and `EXACT` at `600px`.

---

## 15–17. Timing, Easing, Playback & Lifecycle Findings

- Verified `450ms`, `650ms`, and `900ms` durations with `linear`, `precision` (`power2.out`), `cinema` (`power2.inOut`), and `mechanical` (`power3.inOut`).
- Verified `Play`, `Pause`, `Replay`, `Reverse`, `Reset`, range scrubber, and `MOTEXP-01`/`02`/`03` switching with `useGSAP()` + `tl.kill()` cleanup, `useSyncExternalStore` reduced-motion tracking, and `0` orphaned timelines or console errors.

---

## 18–20. Recommendation, Limitations & Implementation Files

- **Recommended Technique**: **`MOTEXP-03` (Hybrid GSAP)** + **`B-delayed` (`20–85%`)** + **`S0 → S1` synchronized handoff**.
- **Limitations**: Remaining 8 letters (`A-01`, `R-01`, `D-01`, `I-01`, `K-01`, `A-02`, `N-01`, `A-03`), `P06` portrait synchronization, and full `MOT-01` timing remain for `PRT-01E.3` and `PRT-02`.
- **Files**: `src/lib/spine-separation.ts`, `src/components/prototype/SpineSeparationLab.tsx`, `src/app/prototype/identity/spine-separation/{page.tsx,page.module.css}`, `tests/unit/spine-separation.test.ts`, `tests/e2e/spine-separation.spec.ts`, `docs/prt-01e-2-spine-separation-report.md`.

---

## 21–23. Verification, Git Status & `PRT-01E.3` Recommendation

- **Checks**: `pnpm typecheck` (`0`), `pnpm lint` (`0`), `pnpm format:check` (`0`), `pnpm test` (`9` files, `26/26` passed, `0`), `pnpm build` (`0`), `pnpm test:e2e` (`22/22` passed in `16.8s`, `0`), `m02-hr.svg` SHA-256 (`E2DD46E8...C01F`).
- **Git**: Current branch `prt-01e-2-spine-separation` (from `prt-01e-1-decomposition` @ `57cfc78`).
- **Recommendation for `PRT-01E.3`**: Proceed to `PRT-01E.3` (complete 10-letter `HARDIK RANA` emergence & `MOT-01` choreography) after human review of `/prototype/identity/spine-separation`.
