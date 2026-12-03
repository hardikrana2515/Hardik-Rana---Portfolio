# PRT-00 — Development Environment Setup Report

**Status**: PASS (PRT-00 Complete — Awaiting Human Approval for PRT-01)  
**Date**: 2026-12-03  
**Branch**: `prt-00-setup` (branched from protected baseline `main`)  
**Frozen Specifications**: All 38 files in `MANIFEST.sha256` preserved unmodified (0 mismatches).

---

## 1. Exact Installed Package Versions & Licenses

### Dependencies
- `next`: `16.5.0` (`MIT`)
- `react`: `19.3.1` (`MIT`)
- `react-dom`: `19.3.1` (`MIT`)
- `gsap`: `3.15.1` (`Standard 'no charge' license: https://gsap.com/standard-license`)
- `@gsap/react`: `2.1.2` (`SEE LICENSE AT https://gsap.com/standard-license`)
- `@fontsource-variable/archivo`: `5.3.0` (`OFL-1.1`)
- `@fontsource/ibm-plex-sans`: `5.3.0` (`OFL-1.1`)
- `@fontsource/ibm-plex-mono`: `5.3.0` (`OFL-1.1`)

### DevDependencies
- `typescript`: `5.9.3` (`Apache-2.0`, pinned `<6.1.0` for `eslint-config-next@16.5.0` peer compatibility)
- `eslint`: `9.39.5` (`MIT`)
- `eslint-config-next`: `16.5.0` (`MIT`)
- `prettier`: `3.10.2` (`MIT`)
- `vitest`: `5.1.2` (`MIT`)
- `@playwright/test`: `1.65.2` (`Apache-2.0`)
- `@axe-core/playwright`: `4.14.1` (`MPL-2.0`)
- `@types/node`: `22.20.7` (`MIT`)
- `@types/react`: `19.3.3` (`MIT`)
- `@types/react-dom`: `19.3.0` (`MIT`)

---

## 2. Architecture Decisions

- **Controlled Manual Initialization**: Initialized Next.js 16.5.0 App Router (`src/` directory, TypeScript, custom CSS + CSS Modules, no Tailwind CSS) directly without overwriting `AGENTS.md`, `docs/`, `.agents/`, `skills-lock.json`, or `assets-staging/`.
- **Self-Hosted Typography**: Integrated `@fontsource-variable/archivo`, `@fontsource/ibm-plex-sans`, and `@fontsource/ibm-plex-mono` (OFL-1.1 WOFF2) via `src/styles/typography.css`, avoiding runtime Google Fonts CDN requests.
- **GSAP Client Boundary**: Created `src/motion/gsap-client.ts` (client-only `ScrollTrigger` registration + availability inspection for `MorphSVGPlugin`, `Flip`, `DrawSVGPlugin`) and `src/motion/policy.ts` (`resolveMotionMode` for Full / Adaptive / Reduced). Native scrolling is preserved (no Lenis or ScrollSmoother).

---

## 3. Browser & Verification Results

- **Browser Cache**: Reused existing `C:\Users\Sai\AppData\Local\ms-playwright\chromium-1255` (`chromium_headless_shell-1255`) with `@playwright/test@1.65.2` without downloading extra browser binaries.
- **`pnpm typecheck`** (`tsc --noEmit`): **PASS** (Exit `0`)
- **`pnpm lint`** (`eslint .`): **PASS** (Exit `0`)
- **`pnpm format:check`**: **PASS** (Exit `0`, all 17 matched files)
- **`pnpm test`** (`vitest run`): **PASS** (Exit `0`, `1` test file, `3/3` tests)
- **`pnpm build`** (`next build`): **PASS** (Exit `0`, static routes `/` and `/_not-found`)
- **`pnpm test:e2e`** (`playwright test` against `next start`): **PASS** (Exit `0`, `4/4` tests including `tests/accessibility/home.a11y.spec.ts` with `0` WCAG 2.0/2.1/2.2 AA axe violations)

---

## 4. Outstanding Blockers & Scope Notes

- **Verification Register (`105` entries)**: All 105 entries in `docs/verification-register.md` remain `OPEN` (as expected at `PRT-00`).
- **Optional Utilities**: `ffmpeg` (on `PATH`), `gravitas` CLI, and `gravitas/schemas/*.json` remain absent and are not required for `PRT-00` or `PRT-01`.
- **Deviations**: `tsconfig.json` `include` was updated by `next build` to include `.next/dev/types/**/*.ts`. Next.js 16.5.0 (`next build`) also appended `<!-- BEGIN:nextjs-agent-rules -->` / `<!-- BEGIN:nextjs-agent-upgrade -->` to `AGENTS.md`; `AGENTS.md` was restored via `git checkout -- AGENTS.md` so all 38/38 `MANIFEST.sha256` files remain intact (note for future `next dev`/`next build` runs).
