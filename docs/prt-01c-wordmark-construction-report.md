# PRT-01C — Complete HARDIK RANA Wordmark Construction Report

**Status**: **PASS** (Six wordmark specimens & `/prototype/identity/wordmark` laboratory verified; awaiting human creative/engineering approval)  
**Branch**: `prt-01c-wordmark` (branched from `prt-01b-3-di-glyphs` @ `b607ffa`)  
**Date**: 2026-12-03

---

## 1. Executive Summary

- Assembled the complete 10-instance `HARDIK RANA` custom vector wordmark (`H-01` through `A-03`) in `src/lib/wordmark.ts` and `src/components/prototype/WordmarkSpecimen.tsx`, reusing approved `H01`, `A02`, `R02`, `D02`, `I01`/`I02`, `K02`, and `N02` definitions.
- Generated 6 primary specimens across 3 composition directions (`WM01` Balanced Architectural, `WM02` Compact Monumental, `WM03` Expanded Editorial) × 2 `I` variants (`I01`, `I02`).
- Built the isolated, `noindex`, server-rendered laboratory at `/prototype/identity/wordmark` with all 9 views (**A–I**), zero GSAP/MorphSVG imports.
- **Recommended Direction (awaiting human approval)**: **`WM02-I01`** (or **`WM01-I01`** if slightly more breathing room is preferred) — `WM02` maximizes cap-height impact (`115.9px` at `960px` width) while `I01` keeps `HARDIK` compact and architecturally pure.

---

## 2. Original M02 and Approved Glyph Preservation

- `assets-staging/brand/m02-hr.svg` untouched (`E2DD46E80E809C8ECDBE6136971E43AEB3813D9541F0FCC5B86B8E62D31EC01F`).
- All 7 approved primary glyphs (`H01`, `A02`, `R02`, `D02`, `I01`, `K02`, `N02`), `I02`, and `H01 + R01` preserved unmodified.

---

## 3. Wordmark Assembly Architecture

- Typed registry `APPROVED_GLYPH_REGISTRY` maps glyph IDs to their single-source paths; `buildWordmarkComposition` computes `x` positions from `letterGap` and `wordGap` without duplicating SVG path strings.

---

## 4. Instance Identifiers & Anchor Assignments

1. `H-01` (`H01`, `anchorRole: "m02-h"`, owns `39x22` Brass crossbar at local `(22, 46)`)
2. `A-01` (`A02`)
3. `R-01` (`R02`)
4. `D-01` (`D02`)
5. `I-01` (`I01` or `I02`)
6. `K-01` (`K02`)
7. `R-02` (`R02`, `anchorRole: "m02-r"`)
8. `A-02` (`A02`)
9. `N-01` (`N02`)
10. `A-03` (`A02`)

---

## 5–8. Composition Directions & Six Primary Specimen Measurements

| Specimen | Direction | I Variant | Letter / Word Gap | Total Ink Width | Total Width | `HARDIK` / `RANA` Width | Cap Height @ `960px` |
|---|---|---|---|---|---|---|---|
| `WM01-I01` | Balanced Architectural | `I01` (`22`) | `14` / `40` | `871` | `1023` | `555` / `428` | `108.9px` |
| `WM01-I02` | Balanced Architectural | `I02` (`54`) | `14` / `40` | `903` | `1055` | `587` / `428` | `105.6px` |
| `WM02-I01` | Compact Monumental | `I01` (`22`) | `8` / `28` | `871` | `963` | `525` / `410` | `115.6px` |
| `WM02-I02` | Compact Monumental | `I02` (`54`) | `8` / `28` | `903` | `995` | `557` / `410` | `111.9px` |
| `WM03-I01` | Expanded Editorial | `I01` (`22`) | `23` / `56` | `871` | `1111` | `600` / `455` | `100.2px` |
| `WM03-I02` | Expanded Editorial | `I02` (`54`) | `23` / `56` | `903` | `1143` | `632` / `455` | `97.4px` |

---

## 9. Equal-Cap-Height Comparison Findings (View C)

- At `64px` cap height, `WM01` balances readability and rhythm; `WM02` delivers tightest monumental lockup without glyph collisions (`>= 8` units clearance); `WM03` feels airy and editorial but elongates the horizontal span.

---

## 10. Equal-Width Comparison Findings (View D)

- In a fixed `960px` container, `WM02-I01` achieves `115.6px` cap height (`+15.4%` taller than `WM03-I01` at `100.2px`), maximizing vertical hero presence.

---

## 11. `I01` vs `I02` Evaluation (View E)

- `I01` (`22` wide) keeps `HARDIK` `32` units narrower (`555` vs `587` in `WM01`), maintaining a crisp vertical rhythm between `D02` and `K02`. `I02` (`54` wide) anchors cap/baseline horizontally but widens `HARDIK` further relative to `RANA` (`428`).

---

## 12. Preliminary Optical-Spacing Observations

- `A–R`, `R–A`, and `A–N` show natural open space around `A02`'s angled legs; `H–A`, `D–I`, and `N–A` will benefit from pair-specific kerning in `PRT-01D` (e.g., tightening `R–A`, `A–R`, and `D–I` slightly relative to `H–A` / `I–K`).

---

## 13. Scale and Legibility Findings (View G)

- Diagnostic horizontal `WM01-I01` at `320px`, `480px`, `768px`, `1024px`, `1440px` container widths produces cap heights of `36.3px`, `54.4px`, `87.1px`, `116.1px`, and `163.3px` respectively — confirming why a folded mobile wordmark (`PRT-01D`) is needed below desktop breakpoints.

---

## 14–15. Recommended Direction & `PRT-01D` Refinements

- **Recommended Direction**: **`WM02-I01`** (with `WM01-I01` as secondary alternative) — pending human visual review.
- **Deferred to `PRT-01D`**: Pair-by-pair optical kerning (`H-A`, `A-R`, `R-D`, `D-I`, `I-K`, `R-A`, `A-N`, `N-A`) and mobile folded `HARDIK / RANA` layout.

---

## 16. Future Morph Geometry Considerations (Untested Proposals)

- All 10 `<g data-instance-id="...">` groups and `[data-accent="m02-crossbar"]` remain independently addressable for `PRT-01E` GSAP/`MorphSVGPlugin` choreography; `H-01` and `R-02` are explicitly tagged as `m02-h` and `m02-r`.

---

## 17. Laboratory Route & Files

- **Route**: `/prototype/identity/wordmark`
- **Files**: `src/lib/wordmark.ts`, `src/components/prototype/WordmarkSpecimen.tsx`, `src/app/prototype/identity/wordmark/page.tsx`, `src/app/prototype/identity/wordmark/page.module.css`, `tests/unit/wordmark.test.ts`, `tests/e2e/wordmark.spec.ts`, `docs/prt-01c-wordmark-construction-report.md`.

---

## 18. Executed Verification Results

| Check | Command | Exit | Outcome |
|---|---|---|---|
| TypeScript | `pnpm typecheck` | `0` | **PASS** |
| ESLint | `pnpm lint` | `0` | **PASS** |
| Prettier | `pnpm format:check` | `0` | **PASS** |
| Unit tests | `pnpm test` | `0` | **PASS** (`6` files, `17/17` tests) |
| Production build | `pnpm build` | `0` | **PASS** (`/`, `/_not-found`, `/prototype/identity/{m02-analysis,hr-glyphs,akn-glyphs,di-glyphs,wordmark}`) |
| Playwright E2E + Axe | `pnpm test:e2e` | `0` | **PASS** (`16/16` tests in `8.2s`, desktop `1440px` + mobile `390px`, `0` overflow, `0` errors) |
| M02 Integrity | `Get-FileHash -Algorithm SHA256` | `0` | **PASS** (`E2DD46E8...C01F`) |

---

## 19. Git Status & Branch Information

- `main`: `0700268` | `prt-00-setup`: `a30ea5a` | `prt-01a-m02-analysis`: `0c2ca41` | `prt-01b-1-hr-glyphs`: `058708f` | `prt-01b-2-akn-glyphs`: `fe64a63` | `prt-01b-3-di-glyphs`: `b607ffa`
- `prt-01c-wordmark` *(current)*: contains the `PRT-01C` files above (`assets-staging/` ignored and unmodified).
