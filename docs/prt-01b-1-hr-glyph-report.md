# PRT-01B.1 — Custom H & R Glyph Engineering Report

**Status**: **PASS** (Laboratory & geometry verified; awaiting human visual/creative approval)  
**Branch**: `prt-01b-1-hr-glyphs` (branched from `prt-01a-m02-analysis` @ `0c2ca41`)  
**Date**: 2026-12-03

---

## 1. Executive Summary

- Constructed source-derived (`H01`, `R01`) and optically refined (`H02`, `R02`) custom vector glyphs in `src/lib/hr-glyphs.ts`, preserving the exact M02 coordinate DNA (`capHeight = 116`, `stemWidth = 22`).
- Built the isolated, `noindex`, server-rendered laboratory at `/prototype/identity/hr-glyphs` with all 8 required views (**A–H**), zero GSAP/MorphSVG bundle impact, and verified desktop (`1440x900`) and mobile (`390x844`) rendering.
- **Recommendation (awaiting human approval)**: **H01** for H (preserves exact `22`-unit Brass crossbar) and **R02** for standalone R (resolves the `9`-unit lower-stem widening while keeping exact outer bowl, counter, and leg weight), while retaining `H01 + R01` for exact fused M02 reconstruction.

---

## 2. Original Identity Integrity

- `assets-staging/brand/m02-hr.svg` untouched (`662 B`).
- **Observed SHA-256**: `E2DD46E80E809C8ECDBE6136971E43AEB3813D9541F0FCC5B86B8E62D31EC01F`.

---

## 3. Glyph Coordinate System

- **Glyph-Local Space**: Cap line `y_local = 0` (`y_M02 = 37`), Baseline `y_local = 116` (`y_M02 = 153`), `capHeight = 116`.
- **Transforms from M02 (`300x190`)**:
  - `H`: `x_local = x_M02 - 73`, `y_local = y_M02 - 37` (`viewBox="0 0 83 116"`)
  - `R`: `x_local = x_M02 - 134`, `y_local = y_M02 - 37` (`viewBox="0 0 98 116"`)
  - Inverse reconstruction: `translate(73, 37)` for H and `translate(134, 37)` for R.

---

## 4. `H01` Construction (Source-Derived)

- `ivoryPath`: `M0 0 H22 V46 H61 V0 H83 V116 H61 V68 H22 V116 H0 Z` (`#E6E0D4`)
- `crossbar`: `<rect x="22" y="46" width="39" height="22" fill="#C7A66B" />` (independently addressable; centered at `y = 57`, `1`-unit optical lift above `58`).

---

## 5. `H02` Optical Refinements

- Tested reducing Brass crossbar height from `22` (`y = 46..68`) to `20` (`y = 47..67`, matching R's `20`-unit top bar).
- **Assessment**: While slightly lighter optically, `H01`'s `22`-unit crossbar preserves the exact signature weight of M02; **`H01` is recommended** unless human review prefers the lighter `H02` bar.

---

## 6. `R01` Construction (Source-Derived)

- `outerPath`: `M0 0 H49 Q94 0 94 38 Q94 63 67 73 L98 116 H71 L31 64 V116 H0 Z`
- `counterPathCW`: `M22 20 H47 Q71 20 71 39 Q71 57 47 57 H22 Z` (`49x37`)
- Preserves M02's `9`-unit lower crotch extension (`x = 22..31, y = 64..116`), making the lower stem `31` units wide.

---

## 7. `R02` Optical Refinements

- `outerPath`: `M0 0 H49 Q94 0 94 38 Q94 63 67 73 L98 116 H71 L31 64 H22 V116 H0 Z`
- Replaces `L31 64 V116` with `L31 64 H22 V116`: keeps the vertical stem a uniform `22` units (`x = 0..22`) top-to-bottom while preserving the exact outer bowl, `49x37` counter, and `~21.4–22`-unit diagonal leg weight.

---

## 8. Exact Geometry Differences

- `H01` vs `H02`: Crossbar `y = 46..68` (`height 22`) vs `y = 47..67` (`height 20`).
- `R01` vs `R02`: Lower stem inner contour `L31 64 V116 H0` (`31`-unit lower stem) vs `L31 64 H22 V116 H0` (`22`-unit uniform stem + `7`-unit crotch shelf).

---

## 9. Fused Reconstruction Results (View F)

- Placing `H01` at `translate(73, 37)` and `R01` at `translate(134, 37)` reproduces the exact M02 outer silhouette, `49x37` counter, and `39x22` Brass crossbar with zero structural gaps.
- **Discrepancy Note**: Overlapping `H01` (`x = 134..156`) and `R01` (`x = 134..156`) double-paints `#E6E0D4` on the shared spine, which can produce subtle subpixel antialiasing differences (~0.5px) at `x = 134`/`x = 156` compared to the single fused M02 path.

---

## 10. Counter Transparency Comparison (View H)

- Compared painted Canvas (`#131414`) counter (`counterPathCW`) vs genuine transparent compound path (`outerPath + counterPathCCW` with `fillRule="evenodd"`) across Carbon (`#131414`), Raised Surface (`#343630`), and Light Diagnostic (`#D8D3C8`).
- **Finding**: Painted counter leaves a dark `#131414` block on non-Carbon surfaces; the opposite-winding `compoundPath` (`evenodd`) punches a true transparent aperture suitable for future photographic integration.

---

## 11. Scale and Legibility Findings (View G)

- Compared `H01` and `R02` at identical `24px`, `48px`, `96px`, and `160px` cap heights. Both remain legible and balanced down to `24px` cap height without viewBox whitespace distortion.

---

## 12. Morph Topology Readiness

- `H01`/`H02`: 1 Ivory closed path (`12` vertices) + 1 independent Brass `<rect>` (`BA-01`).
- `R01`/`R02`: 1 outer contour (`11` vertices/curves) + 1 counter (`5` vertices/curves, CW for painted or CCW for compound `evenodd`).
- **Recommendation**: Keep `H01` and `R01` preserved for `PRT-01E` morph experiments; separate `H` and `R` as synchronized independent shapes (with R using `compoundPath` or paired counter) rather than morphing a single fused compound `H+R` path.

---

## 13. Recommended H and R Candidates (For Human Approval)

- **Recommended H**: **`H01`** (exact M02 crossbar weight).
- **Recommended R**: **`R02`** (uniform `22`-unit vertical stem for standalone wordmark legibility), with **`R01`** retained for exact fused M02 rest state.

---

## 14. Remaining Creative & Technical Risks

- **Release Exclusion Requirement**: `/prototype/identity/hr-glyphs` and `/prototype/identity/m02-analysis` use `robots: { index: false, follow: false }`; **explicit exclusion from production build/routes is still required** before Phase 8/10 release (`noindex` alone is insufficient).
- **Morph Transition**: Switching/interpolating from `R01` (fused M02) to `R02` (standalone R) and `compoundPath` behavior under `MorphSVGPlugin` remain untested until `PRT-01E`.

---

## 15. Laboratory Route & Implementation Files

- **Route**: `/prototype/identity/hr-glyphs`
- **Files**: `src/lib/hr-glyphs.ts`, `src/app/prototype/identity/hr-glyphs/page.tsx`, `src/app/prototype/identity/hr-glyphs/page.module.css`, `tests/unit/hr-glyphs.test.ts`, `tests/e2e/hr-glyphs.spec.ts`, `docs/prt-01b-1-hr-glyph-report.md`.

---

## 16. Executed Verification Results

| Check | Command | Exit | Outcome |
|---|---|---|---|
| TypeScript | `pnpm typecheck` | `0` | **PASS** |
| ESLint | `pnpm lint` | `0` | **PASS** |
| Prettier | `pnpm format:check` | `0` | **PASS** |
| Unit tests | `pnpm test` | `0` | **PASS** (`3` files, `8/8` tests) |
| Production build | `pnpm build` | `0` | **PASS** (`/`, `/_not-found`, `/prototype/identity/hr-glyphs`, `/prototype/identity/m02-analysis`) |
| Playwright E2E + Axe | `pnpm test:e2e` | `0` | **PASS** (`10/10` tests in `7.2s`, desktop `1440px` + mobile `390px`, `0` overflow, `0` errors) |
| M02 Integrity | `Get-FileHash -Algorithm SHA256` | `0` | **PASS** (`E2DD46E8...C01F`) |

---

## 17. Git Status & Branch Information

- `main`: `0700268`
- `prt-00-setup`: `a30ea5a`
- `prt-01a-m02-analysis`: `0c2ca41`
- `prt-01b-1-hr-glyphs` *(current)*: contains `PRT-01B.1` files (`assets-staging/` ignored and unmodified).
