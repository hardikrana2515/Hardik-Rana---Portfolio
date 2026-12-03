# PRT-01A — Original M02 Geometry & Construction Analysis Report

**Status**: **PASS** (Isolated analysis & laboratory verified; awaiting human visual/engineering approval for `PRT-01B`)  
**Branch**: `prt-01a-m02-analysis` (branched from `prt-00-setup` @ `a30ea5a`)  
**Date**: 2026-12-03

---

## 1. Executive Summary

- **Observed**: `assets-staging/brand/m02-hr.svg` (`662 B`) is intact and byte-identical to its approved SHA-256 checksum (`E2DD46E80E809C8ECDBE6136971E43AEB3813D9541F0FCC5B86B8E62D31EC01F`).
- **Observed**: The original mark is a 3-layer SVG (`viewBox="0 0 300 190"`) with a fused Ivory (`#E6E0D4`) `H+R` outer silhouette, a solid Canvas (`#131414`) R counter cutout painted on top (not an `evenodd` compound hole), and a front Brass (`#C7A66B`) crossbar `<rect>`.
- **Delivered**: Built the isolated, `noindex`, server-rendered laboratory at `/prototype/identity/m02-analysis` with static views **A–E** (`src/app/prototype/identity/m02-analysis/page.tsx`, `src/lib/m02-geometry.ts`) without touching `/` or importing `MorphSVGPlugin`, `Flip`, or `DrawSVGPlugin` into shared bundles.

---

## 2. Original M02 Integrity Verification

- **Source**: `assets-staging/brand/m02-hr.svg` (immutable, untouched)
- **Observed SHA-256**: `E2DD46E80E809C8ECDBE6136971E43AEB3813D9541F0FCC5B86B8E62D31EC01F` (exact match)
- **Observed `viewBox` / Sizing**: `viewBox="0 0 300 190"`, `width="100%"`, no `height` attribute
- **Observed Layering (Painter's Order)**:
  1. `<path d="M73 37 H95 V83 H134 V37 H183 Q228 37 228 75 Q228 100 201 110 L232 153 H205 L165 101 V153 H134 V105 H95 V153 H73Z" fill="#E6E0D4"/>`
  2. `<path d="M156 57 H181 Q205 57 205 76 Q205 94 181 94 H156Z" fill="#131414"/>`
  3. `<rect x="95" y="83" width="39" height="22" fill="#C7A66B"/>`

---

## 3. Exact Measured Geometry (Observed & Mathematically Deduced)

- **Overall Bounds**: `x = 73..232` (`width = 159`), `y = 37..153` (`cap height = 116`).
- **ViewBox Margins**: Top `37`, Bottom `37` (mathematically centered vertically); Left `73`, Right `68` (optical right offset for R leg flare).
- **Stems & Bars**:
  - H left stem: `x = 73..95` (`22` units wide)
  - Shared spine (upper, `y = 37..101`): `x = 134..156` (`22` units wide)
  - Shared spine (lower, `y = 101..153`): `x = 134..165` (`31` units wide due to `9`-unit crotch step from `(165,101)`)
  - Brass crossbar: `x = 95..134`, `y = 83..105` (`39 x 22` units; center `y = 94` vs mathematical midpoint `95`)
  - R top horizontal bar: `y = 37..57` (`20` units thick)
  - R counter cutout: `x = 156..205` (`49` wide), `y = 57..94` (`37` tall)
  - R right bowl curve thickness: `228 - 205 = 23` units
  - R diagonal leg foot: `x = 205..232` (`27` wide at baseline)

---

## 4. H Construction Analysis

- **Left Stem**: `x = 73..95`, `y = 37..153` (`22 x 116`).
- **Shared Stem**: `x = 134..156` (`22` wide above crotch; `134..165` = `31` wide below `y = 101`).
- **Crossbar**: `39` wide × `22` tall (`y = 83..105`), flush between `x = 95` and `x = 134`.
- **Negative Space**: Upper aperture `39 x 46` (`y = 37..83`), lower aperture `39 x 48` (`y = 105..153`) — `1`-unit optical lift on the crossbar.
- **Junctions**: Sharp `90°` orthogonal corners (`H`/`V` commands); outer Ivory contour steps around the crossbar (`V83 H134 V37` and `V105 H95 V153`).

---

## 5. R Construction Analysis

- **Bowl Outer Contour**: `H183 Q228 37 228 75 Q228 100 201 110` (two quadratic Béziers; control points `(228,37)` and `(228,100)`).
- **Counter Geometry**: `M156 57 H181 Q205 57 205 76 Q205 94 181 94 H156Z` (control points `(205,57)` and `(205,94)`).
- **Diagonal Leg**: Outer edge `(201,110) → (232,153)` (`≈54.2°` from horizontal, length `≈53.0`); inner edge `(205,153) → (165,101)` (`≈52.4°`, length `≈65.6`); perpendicular leg thickness `≈21.4–22` units.
- **Optical Balance**: Right bowl curve (`23` units) is `+1` unit thicker than the `22`-unit vertical stem; top bar (`20` units) is `-2` units thinner to prevent top-heaviness.

---

## 6. Shared Spine Analysis

- **Fused Contour**: In `m02-hr.svg`, H and R are **not** two overlapping glyphs—Layer 1 is one continuous outer silhouette (`...H134 V37 H183 ... L165 101 V153 H134...`).
- **Conceptual Overlap (`x = 134..156`)**: The `22`-unit vertical spine serves simultaneously as H's right stem and R's left stem.
- **Lower Crotch Step (`x = 156..165, y = 101..153`)**: R's inner leg junction `(165,101)` drops vertically to `(165,153)`, extending `9` units right of `x = 156`. Separating H (`x = 73..156`) from R (`x = 134..232`) requires deciding whether that `9`-unit lower step belongs exclusively to R (recommended, keeping H's right stem cleanly `22` units wide at `x = 134..156`).
- **Seam Risk**: Simply translating two separate `#E6E0D4` paths apart without cleanly closing H at `x = 156` and R at `x = 134` cannot reproduce the original silhouette cleanly; closed independent `H` and `R` shapes overlapping on `x = 134..156` *can* reproduce the exact silhouette at rest.

---

## 7. Reusable Geometric Design DNA (Candidate Rules for `H, A, R, D, I, K, N`)

- **Cap Height**: `116` units (`y = 37..153`) in `190`-unit vertical coordinate space.
- **Primary Vertical Stem**: `22` units (`~19%` of cap height).
- **Horizontal Bars**: `20`–`22` units (`22` for crossbars, `20` for top/bottom terminals).
- **Curves**: Quadratic Béziers (`Q`) with axis-aligned control points (`+1` unit optical thickening to `23` units on outer bowl apexes).
- **Diagonals**: `≈52°–54°` from horizontal, `≈21.4–22` perpendicular stroke weight (`K`, `A`, `N`).
- **Corners**: Crisp `0`-radius architectural corners (`H`/`V`/`L` commands).
- **Optical Alignment**: `1`-unit upward crossbar lift (`y = 94` vs `95`); asymmetric right margin (`68` vs `73`) for diagonal leg flare.

---

## 8. Optical and Scale Observations (Observed in View E)

- At `120px`, `240px`, and `360px` widths, the `22`-unit stems, `39x22` Brass crossbar, and `49x37` R counter read with crisp architectural authority.
- At `24px`–`40px` widths, the `39x22` Brass crossbar remains distinct, though the `7–11` unit middle-bar bridge below the R counter (`y = 94..101`) tightens visually (relevant to `F02`/`F03` favicon comparisons later).

---

## 9. Candidate Morph Topology Approaches (Untested Proposals)

1. **Approach A — Synchronized Multi-Shape Decomposition (Recommended for `PRT-01E`)**:
   - At rest, render exact unmodified `m02-hr.svg` (or exact overlapping `H` [`x=73..156`] + `R` [`x=134..232`] + `Crossbar` [`95,83,39,22`] + `Counter` [`156,57`]).
   - On transformation start, separate `H` and `R` cleanly from the shared spine (`x=134..156`), morph/reveal `A R D I K` and `A N A` as synchronized independent `<path>` / `<rect>` primitives, and keep R's counter paired with R (or convert R to a single `evenodd` compound path).
   - *Pros*: Avoids compound-path self-intersections and preserves the Brass crossbar (`BA-01`) as an independent rect.
2. **Approach B — Single Compound-Path Morph**:
   - *Cons*: High risk of `MorphSVGPlugin` point-correspondence scrambling and self-intersections when splitting 1 fused `H+R` path + separate `#131414` counter into 10 letters.

---

## 10. Risks and Unresolved Geometry Questions

- **Untested**: Actual `MorphSVGPlugin` interpolation between separated `R` + `R counter` vs `evenodd` compound `R`.
- **Unresolved**: Exact `HARDIK RANA` horizontal letter spacing (`10–16` candidate) and mobile folded layout geometry (deferred to `PRT-01B`–`PRT-01D`).

---

## 11. Implemented Laboratory Route & Files

- **Route**: `/prototype/identity/m02-analysis` (`robots: noindex, nofollow`, server-rendered, zero GSAP/MorphSVG imports)
- **Files Created**:
  - `src/lib/m02-geometry.ts`
  - `src/app/prototype/identity/m02-analysis/page.tsx`
  - `src/app/prototype/identity/m02-analysis/page.module.css`
  - `tests/unit/m02-geometry.test.ts`
  - `tests/e2e/m02-analysis.spec.ts`
  - `docs/prt-01a-identity-analysis-report.md`

---

## 12. Executed Engineering Verification

| Check | Command | Exit | Outcome |
|---|---|---|---|
| TypeScript | `pnpm typecheck` | `0` | **PASS** |
| ESLint | `pnpm lint` | `0` | **PASS** |
| Prettier | `pnpm format:check` | `0` | **PASS** |
| Unit tests | `pnpm test` | `0` | **PASS** (`2` files, `5/5` tests) |
| Production build | `pnpm build` | `0` | **PASS** (`/`, `/_not-found`, `/prototype/identity/m02-analysis`) |
| Playwright E2E + Axe | `pnpm test:e2e` | `0` | **PASS** (`8/8` tests in `6.6s`) |
| M02 Integrity | `Get-FileHash -Algorithm SHA256` | `0` | **PASS** (`E2DD46E8...C01F`) |

---

## 13. Git Branch and Working-Tree Status

- `main`: baseline `0700268`
- `prt-00-setup`: approved PRT-00/00A commit `a30ea5a`
- `prt-01a-m02-analysis` *(current)*: contains the isolated `PRT-01A` files above (`assets-staging/` remains untracked/ignored and untouched).

---

## 14. Recommendation for `PRT-01B`

- **Proceed to `PRT-01B` after human visual review of `/prototype/identity/m02-analysis`** (views A–E) to approve the `22`-unit stem / `116`-unit cap-height DNA and the `x=156` H/R separation boundary before constructing the 7 custom glyphs (`H, A, R, D, I, K, N`).
