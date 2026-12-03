# PRT-01E.1 — Exact M02 Decomposition & First-Frame Equivalence Report

**Status**: **PASS** (Static decomposition & 42-case browser-native raster matrix verified; awaiting human approval)  
**Branch**: `prt-01e-1-decomposition` (branched from `prt-01d-optical-responsive` @ `4b5b284`)  
**Date**: 2026-12-03

---

## 1. Executive Summary

- Evaluated `DEC-01` (overlapping `H01 + R01`), `DEC-02` (single-paint shared spine), `DEC-03` (authoritative original rest State A → `DEC-01` State B), and `DEC-04` (counter transparency) in Chromium via a browser-native SVG-to-Canvas raster diff harness (`src/lib/raster-diff.ts`).
- **Observed**: At `600px` (`1x`, `2x`, `3x`), both `DEC-01` and `DEC-02` achieve **`EXACT`** (`0` differing pixels). At fractional/scaled widths (`48px`–`360px` and `+0.5px` offset), `DEC-01` exhibits `0.36%–9.44%` mark-region AA differences, whereas `DEC-02` exhibits `0.99%–26.16%` due to the abutting seam at `x = 156`.
- **Recommended Rest-State Architecture**: **`DEC-03`** (Authoritative Original M02 as State A rest → `DEC-01` as State B pre-motion handoff), guaranteeing `0` differing pixels at rest across all widths, DPRs, and subpixel positions.

---

## 2. Original Identity Integrity

- `assets-staging/brand/m02-hr.svg` untouched (`E2DD46E80E809C8ECDBE6136971E43AEB3813D9541F0FCC5B86B8E62D31EC01F`).

---

## 3. Authoritative Rendering Methodology

- Reference renders exact `M02_SOURCE` (`viewBox="0 0 300 190"`, Ivory `#E6E0D4` outer path, Carbon `#131414` painted counter, Brass `#C7A66B` `<rect x="95" y="83" width="39" height="22">`) onto `<canvas>` over `#131414`.

---

## 4–6. `DEC-01`, `DEC-02`, and `DEC-03` Findings

- **`DEC-01` (`H01` @ `(73,37)` + `R01` @ `(134,37)`)**: Reproduces the exact silhouette mathematically; double-paints `#E6E0D4` on `x = 134..156`, causing only AA edge thickening (`maxChannelDiff` `23–53`) at non-integer pixel boundaries.
- **`DEC-02` (Single-Paint Spine)**: Splits `hLeftStem` (`73..95`), `sharedSpine` (`134..156`), and `rBodyNoSpine` (`156..232`). Eliminates overlap, but introduces an abutting subpixel seam at `x = 156` that produces `2–3×` more differing pixels than `DEC-01` at `48px`–`360px`.
- **`DEC-03` (Exact Silhouette Handoff)**: Renders exact Original M02 in State A (`0` pixel difference everywhere) and swaps statically to `DEC-01` (State B) at motion start.

---

## 7. `DEC-04` Counter Comparison (View F)

- Compared Painted (`#131414`) vs Transparent Compound Path (`evenodd`, CCW inner contour) across Carbon (`#131414`), Raised (`#343630`), Diagnostic Slate (`#202B30`), and Contrasting Light (`#D8D3C8`). Painted matches original on Carbon; `evenodd` provides true transparency on non-Carbon surfaces.

---

## 8. Shared Spine Ownership Analysis (View C)

- `H-01` (`x = 73..156`) and `R-02` (`R01` `x = 134..232`) share `x = 134..156` (`22` units); `R01` retains the `+9`-unit crotch extension (`x = 156..165, y = 101..153`) prior to `R01 → R02` refinement.

---

## 9–12. Raster Comparison Methodology & Observed Measurements

*(Measured in Chromium via `M02RasterDiffInspector` across `42` test cases: `6` widths × `3` DPRs + `3` `+0.5px` fractional offsets × `2` candidates)*:

| Candidate | Width | DPR | Mark Px | Diff Px | Diff % (Mark) | Max Ch. Diff | Classification |
|---|---|---|---|---|---|---|---|
| `DEC-01` | `48px` | `1x` | `360` | `34` | `9.44%` | `52` | `GEOMETRY DIFFERENCE` *(AA threshold >5% at tiny 48px)* |
| `DEC-02` | `48px` | `1x` | `360` | `78` | `21.67%` | `57` | `GEOMETRY DIFFERENCE` *(x=156 seam)* |
| `DEC-01` | `96px` | `1x` | `1209` | `39` | `3.23%` | `23` | `AA-ONLY` |
| `DEC-02` | `96px` | `1x` | `1241` | `120` | `9.67%` | `54` | `GEOMETRY DIFFERENCE` *(x=156 seam)* |
| `DEC-01` | `160px` | `1x` | `3268` | `91` | `2.78%` | `53` | `AA-ONLY` |
| `DEC-02` | `160px` | `1x` | `3270` | `289` | `8.84%` | `59` | `GEOMETRY DIFFERENCE` *(x=156 seam)* |
| `DEC-01` | `240px` | `1x` | `7066` | `116` | `1.64%` | `53` | `AA-ONLY` |
| `DEC-02` | `240px` | `1x` | `7066` | `219` | `3.10%` | `42` | `AA-ONLY` |
| `DEC-01` | `360px` | `1x` | `15799` | `174` | `1.10%` | `53` | `AA-ONLY` |
| `DEC-02` | `360px` | `1x` | `15799` | `567` | `3.59%` | `63` | `AA-ONLY` |
| `DEC-01` | `600px` | `1x/2x/3x` | `42670/169993/381973` | `0` | `0.00%` | `0` | **`EXACT`** |
| `DEC-02` | `600px` | `1x/2x/3x` | `42670/169993/381973` | `0` | `0.00%` | `0` | **`EXACT`** |
| `DEC-01 (+0.5px)` | `160px` | `1x` | `3282` | `79` | `2.41%` | `40` | `AA-ONLY` |
| `DEC-02 (+0.5px)` | `160px` | `1x` | `3284` | `277` | `8.43%` | `47` | `GEOMETRY DIFFERENCE` *(x=156 seam)* |

*(Note: At `48px` (`360` mark pixels), `34` edge-AA pixels along `x=134`/`x=156` exceed `5%` of the small mark area, triggering the conservative `>5%` threshold; visually they are confined to the 2 vertical spine edges.)*

---

## 13–16. Recommended Architecture, Anchor Metadata & Limitations

- **Recommended Rest-State**: **`DEC-03`** (Authoritative Original M02 at rest → `DEC-01` at transformation start).
- **Anchor Metadata (`TRANSFORMATION_ANCHORS`)**: `H-01` (`H01 → H01`, `translate(73, 37)`, owns Brass crossbar), `R-02` (`R01 → R02`, `translate(134, 37)`, owns counter).
- **Future Morph Risks (Untested)**: `R01 → R02` lower-stem interpolation (`L31 64 V116` → `L31 64 H22 V116`) and counter handling during `MorphSVGPlugin` remain to be tested in `PRT-01E.2`.

---

## 17–20. Files, Verification, Git Status & `PRT-01E.2` Recommendation

- **Files**: `src/lib/m02-decomposition.ts`, `src/lib/raster-diff.ts`, `src/components/prototype/M02RasterDiffInspector.tsx`, `src/app/prototype/identity/m02-decomposition/{page.tsx,page.module.css}`, `tests/unit/m02-decomposition.test.ts`, `tests/e2e/m02-decomposition.spec.ts`, `docs/prt-01e-1-decomposition-report.md`.
- **Checks**: `pnpm typecheck` (`0`), `pnpm lint` (`0`), `pnpm format:check` (`0`), `pnpm test` (`8` files, `23/23` passed, `0`), `pnpm build` (`0`), `pnpm test:e2e` (`20/20` passed in `9.7s`, `0`), `m02-hr.svg` SHA-256 (`E2DD46E8...C01F`).
- **Git**: Current branch `prt-01e-1-decomposition` (from `prt-01d-optical-responsive` @ `4b5b284`).
- **Recommendation for `PRT-01E.2`**: Proceed to `PRT-01E.2` (`R01 → R02` interpolation & `DEC-03` → `WM04-I01` / `FM01` emergence choreography) after human review of `/prototype/identity/m02-decomposition`.
