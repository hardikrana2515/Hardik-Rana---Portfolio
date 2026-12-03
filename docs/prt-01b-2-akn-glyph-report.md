# PRT-01B.2 — Custom A, K & N Glyph Engineering Report

**Status**: **PASS** (Isolated A, K, N geometry & laboratory verified; awaiting human creative/engineering approval)  
**Branch**: `prt-01b-2-akn-glyphs` (branched from `prt-01b-1-hr-glyphs` @ `058708f`)  
**Date**: 2026-12-03

---

## 1. Executive Summary

- Engineered `A01`/`A02`, `K01`/`K02`, and `N01`/`N02` in `src/lib/akn-glyphs.ts` on the approved `116`-unit cap height (`y = 0..116`), `22`-unit primary stem DNA, using Ivory (`#E6E0D4`) with true transparent compound counter geometry (`evenodd`, CCW inner contour) for `A`.
- Built the isolated, `noindex`, server-rendered laboratory at `/prototype/identity/akn-glyphs` with all 9 required views (**A–I**), zero GSAP/MorphSVG imports, and verified desktop (`1440x900`) and mobile (`390x844`) rendering.
- **Recommendations (awaiting human approval)**: **`A02`**, **`K02`**, and **`N02`**.

---

## 2. Original Identity & Approved H/R Integrity

- `assets-staging/brand/m02-hr.svg` untouched (`E2DD46E80E809C8ECDBE6136971E43AEB3813D9541F0FCC5B86B8E62D31EC01F`).
- Approved `H01`, `R02`, and `H01 + R01` fused reconstruction in `src/lib/hr-glyphs.ts` preserved unmodified (verified by unit tests).

---

## 3. Shared Coordinate System

- Cap line: `y = 0`, Baseline: `y = 116`, Cap height: `116` units.
- Primary vertical stem: `22` units (`21` optical compensation in `N02`), horizontal stroke reference: `20–22` units (`19` optical crossbar in `A02`).

---

## 4. `A01` and `A02` Construction

- **`A01` (`100x116`, flat apex `26`)**: `M37 0 H63 L100 116 H77 L68 88 H32 L23 116 H0 Z M50 28 L38 68 H62 Z` (20-unit crossbar `y=68..88`, `24x40` CCW counter).
- **`A02` (`96x116`, flat apex `24`)**: `M36 0 H60 L96 116 H74 L66 89 H30 L22 116 H0 Z M48 27 L36 70 H60 Z` (19-unit crossbar `y=70..89`, taller `24x43` CCW counter for 3x wordmark repetition).

---

## 5. `K01` and `K02` Construction

- **`K01` (`92x116`, symmetric junction `y=58`)**: `M0 0 H22 V54 L64 0 H92 L44 58 L92 116 H64 L22 62 V116 H0 Z`.
- **`K02` (`92x116`, asymmetric junction `y=52..56`, inset top terminal `x=90`)**: `M0 0 H22 V52 L64 0 H90 L44 56 L92 116 H64 L22 62 V116 H0 Z`.

---

## 6. `N01` and `N02` Construction

- **`N01` (`94x116`, `22`-unit stems)**: `M0 0 H22 L72 77 V0 H94 V116 H72 L22 39 V116 H0 Z`.
- **`N02` (`96x116`, `21`-unit optical stems)**: `M0 0 H21 L75 79 V0 H96 V116 H75 L21 37 V116 H0 Z`.

---

## 7. Exact Geometry Differences

- `A01` → `A02`: Width `100` → `96`, apex `26` → `24`, crossbar `20` (`y=68..88`) → `19` (`y=70..89`), counter height `40` → `43`.
- `K01` → `K02`: Upper arm junction `y=54` → `y=52`, inflection `(44,58)` → `(44,56)`, top terminal `x=92` → `x=90`.
- `N01` → `N02`: Width `94` → `96`, stems `22` → `21`, inner counter width `50` → `54`, diagonal junctions `(72,77)/(22,39)` → `(75,79)/(21,37)`.

---

## 8. Perpendicular Diagonal Measurements

*(Measured perpendicular to stroke vectors, not horizontal/vertical spans)*:
- **`A01`**: `20.89–21.91` units (`72.3°`) | **`A02`**: `19.46–21.01` units (`72.8°`)
- **`K01`**: `21.40` units upper & lower (`52.1°`) | **`K02`**: `19.63` upper (`51.1°`) / `20.93–21.86` lower (`51.3°`, matching `R02`'s `52.4°`–`54.2°` leg)
- **`N01`**: `21.24` units (`57.0°`) | **`N02`**: `20.88` units (`55.6°`)

---

## 9. Optical Balance Findings

- `A02` avoids top-apex clogging and stays airy across repeated `A · A · A` specimens.
- `K02`'s inset top terminal (`90` vs `92`) and lifted junction (`y=52..56`) anchor visual weight toward the baseline.
- `N02`'s `21`-unit stems and `54`-unit inner aperture prevent N from reading darker than `H01` (`83` wide) at identical cap height.

---

## 10. Candidate Width & Spacing Observations

- Preliminary advance widths (`sideBearings: 0/0`): `H01=83`, `A02=96`, `R02=98`, `K02=92`, `N02=96`. Diagnostic pairs (`HA`, `AH`, `AR`, `RA`, `RK`, `KR`, `KN`, `NK`, `AN`, `NA`) use neutral `14px` spacing; final kerning is deferred to `PRT-01C`/`PRT-01D`.

---

## 11. Counter & Junction Analysis

- `A01`/`A02` use opposite-winding CCW inner triangles (`evenodd`), rendering cleanly across Carbon (`#131414`), Raised (`#343630`), and Diagnostic Slate (`#202B30`).
- `K02` and `N02` avoid acute-corner ink traps at small sizes by using architectural orthogonal stem joins.

---

## 12. Scale & Legibility Findings

- Evaluated at `24px`, `48px`, `96px`, and `160px` cap heights (View H): `A02`, `K02`, and `N02` remain distinct and balanced down to `24px`.

---

## 13. Morph Topology Considerations (Untested Proposals)

- `A01`/`A02`: 2 closed subpaths (CW outer + CCW counter); `K01`/`K02` & `N01`/`N02`: 1 closed subpath each.
- Recommended emergence strategy for `PRT-01E`: independent synchronized `<path>` emergence/clipping per letter rather than splitting one compound path, avoiding self-intersections when introducing `A` (with counter) and `K`/`N`.

---

## 14. Recommended A, K & N Variants (For Human Approval)

- **Recommended A**: **`A02`**
- **Recommended K**: **`K02`**
- **Recommended N**: **`N02`**

---

## 15. Remaining Risks

- `D` and `I` remain to be engineered in `PRT-01B.3`, followed by full `HARDIK RANA` kerning (`PRT-01C`/`D`) and `MorphSVGPlugin` testing (`PRT-01E`).
- Prototype routes (`/prototype/identity/*`) must be explicitly excluded from production release (`noindex` alone is insufficient).

---

## 16. Laboratory Route & Implementation Files

- **Route**: `/prototype/identity/akn-glyphs`
- **Files**: `src/lib/akn-glyphs.ts`, `src/app/prototype/identity/akn-glyphs/page.tsx`, `src/app/prototype/identity/akn-glyphs/page.module.css`, `tests/unit/akn-glyphs.test.ts`, `tests/e2e/akn-glyphs.spec.ts`, `docs/prt-01b-2-akn-glyph-report.md`.

---

## 17. Executed Verification Results

| Check | Command | Exit | Outcome |
|---|---|---|---|
| TypeScript | `pnpm typecheck` | `0` | **PASS** |
| ESLint | `pnpm lint` | `0` | **PASS** |
| Prettier | `pnpm format:check` | `0` | **PASS** |
| Unit tests | `pnpm test` | `0` | **PASS** (`4` files, `11/11` tests) |
| Production build | `pnpm build` | `0` | **PASS** (`/`, `/_not-found`, `/prototype/identity/{m02-analysis,hr-glyphs,akn-glyphs}`) |
| Playwright E2E + Axe | `pnpm test:e2e` | `0` | **PASS** (`12/12` tests in `8.5s`, desktop `1440px` + mobile `390px`, `0` overflow, `0` errors) |
| M02 Integrity | `Get-FileHash -Algorithm SHA256` | `0` | **PASS** (`E2DD46E8...C01F`) |

---

## 18. Git Status & Branch Information

- `main`: `0700268` | `prt-00-setup`: `a30ea5a` | `prt-01a-m02-analysis`: `0c2ca41` | `prt-01b-1-hr-glyphs`: `058708f`
- `prt-01b-2-akn-glyphs` *(current)*: contains the `PRT-01B.2` files above (`assets-staging/` ignored and unmodified).
