# PRT-B.3 — Signature Cinematic Motion, Premium Hardware & Project Experience Refinement Report

**Branch**: `prt-b-3-pinned-exhibition`  
**Recoverable Checkpoint**: `89e0572` (`chore(prt-b-3): checkpoint initial pinned exhibition before signature motion refinement`)  
**Routes**: `/prototype/hero`, `/work/nuvora`, `/work/talkyy`, `/work/wordloom`  
**Status**: Refinement and automated verification complete; awaiting human creative review.

---

## 1. Root Cause of Mixed-Project States & Revised Scene Controller

- **Root Cause**: The prior `SelectedWorkExhibition.tsx` bound project text opacity/y and screen `clip-path` wipes directly to a scrubbed `ScrollTrigger` timeline (`scrub: 0.35`) over `0.24–0.38` and `0.62–0.76`. Stopping scrolling anywhere inside those windows froze the timeline mid-transition with two project titles, descriptions, and action buttons visibly overlapping.
- **Revised Authoritative Controller**:
  - **Separated Ownership**: `ScrollTrigger.create({ pin: true, onUpdate })` handles only stage pinning and threshold detection; an independent, interruption-safe GSAP timeline (`runArchitecturalExchange`) executes the scene change.
  - **Hysteresis**: Forward thresholds (`0.33`, `0.67`) and reverse thresholds (`0.61`, `0.27`) provide a `6%` deadband against boundary jitter.
  - **Deterministic Completion**: Once a threshold is crossed, the `~0.82s` exchange timeline runs to `100%` completion even if scrolling stops immediately. Rapid reversals or multi-project jumps update `requestedIndexRef.current` so `onComplete` chains cleanly without competing timelines.
  - **Mutually Exclusive Identity**: Only the committed project (`committedIndex`) is rendered in `[data-project-text]`, swapped atomically at Beat C while concealed behind the architectural shutter.

---

## 2. Final Project-Switching Choreography (Architectural Scene Exchange)

1. **Beat A (`0.00s–0.24s`)**: Outgoing project typography retracts cleanly via `clip-path: inset(0 0 100% 0)` (mirrored in reverse) while DV-06 Laptop and Smartphone gently recede (`scale: 0.968`, `rotateY: dir * 2.2deg`, `y: -5px`).
2. **Beat B (`0.06s–0.28s`)**: A deterministic `6×3` SVG architectural shutter (`0.45` unit cell overlap to prevent subpixel seams) sweeps closed across both screens.
3. **Beat C**: Atomic state swap (`committedIndex = requestedIndexRef.current`) while both screens are concealed.
4. **Beat D & E**: The architectural shutter opens in deterministic stagger order, incoming typography unfolds via editorial mask, and both devices settle back to `(scale: 1, rotateY: 0, y: 0)`.

---

## 3. Premium Hardware Decisions (DV-06)

- **Shared 135° Studio Key Light**: Both `LaptopFrame.tsx` and `SmartphoneFrame.tsx` / `CombinedDeviceShowcase.tsx` use multi-stop anodized Carbon and subtle titanium/muted-Brass rim highlights (`rgba(230,224,212,0.28)` → `rgba(199,166,107,0.16)` → `#121312`), avoiding gold-plated looks and commercial markings.
- **Laptop (`DV-06`)**: `1.5px` chamfered rim, recessed `#050506` glass bezel with centered optical camera housing, dark-anodized hinge barrel, inline SVG 5-row staggered chiclet keybed (`viewBox="0 0 536 112"`), recessed trackpad, and tapered front chassis lip with thumb scoop and grounded studio shadow.
- **Smartphone (`DV-06`)**: Brushed dark-titanium outer rail, physical left/right side buttons, `5px` inner black glass bezel with non-obstructive earpiece slit, and grounded shadow casting onto the laptop's right deck.

---

## 4. Dedicated Project Pages & Cinematic Preview Exchange

- **Editorial Redesign (`ProjectDetailPage.tsx`)**: Replaced repetitive bordered cards and static technical document styling with per-project `data-theme` accents (`nuvora` info dot, `talkyy` signal dot, `wordloom` editorial rhythm), masked display title opening, animated `CombinedDeviceShowcase` assembly, numbered ruled feature rows, broadsheet architecture ledger, two-column technical decisions, paired Challenge → Resolution rows, and a full-width Next-Project footer band.
- **Removed Visitor-Facing Dev Labels**: Removed `"PRT-B.4"` placeholder text from visitor-facing UI while preserving the silent `[data-prt-b4-slot={project.id}]` DOM integration boundary.
- **SVG Mask Upgrade (`ProjectPreviewStage.tsx`)**: Added unique-ID (`useId()`) SVG `<mask>` `6×3` / `4×3` cell expansions layered with `gsap/Flip` device continuity and direction-aware `clip-path` reveals.

---

## 5. ChapterProgressRail & Hero-to-Exhibition Entrance

- **Rail Overlap Resolution**: `ChapterProgressRail` was compacted to the `right: 0.75rem` edge gutter (labels revealed on hover/focus) and `SelectedWorkExhibition` reserves `padding-right: clamp(5.5rem, 7.5vw, 7.5rem)` at `>= 1024px`. Verified zero bounding-box intersection across `1024px`, `1280px`, and `1440px`.
- **Hero-to-Exhibition Entrance**: Separate non-pinning ScrollTrigger (`start: "top 88%", end: "top 14%"`) animates the horizontal eyebrow rule (`scaleX: 0 → 1`), metadata block, laptop, and smartphone into their pinned resting coordinates without conflicting with `HeroMotionController` (`MOT-03`) or `runArchitecturalExchange`.

---

## 6. Rejected Alternatives

1. **Rejected — Scrubbed Mid-Transition Text Crossfade**: Left overlapping project identities when scrolling paused mid-window.
2. **Rejected — Offscreen `opacity: 0.35` on Scroll-Animated Feature Rows**: Triggered Axe WCAG 2.2 AA contrast failures (`1.92:1`); replaced with transform-only (`y`) scroll entrance keeping `100%` text contrast.
3. **Rejected — Nested `<main>` Inside `ProjectDetailPage`**: `layout.tsx` already provides `<main id="main-content">`; changed detail container to `<div>`.

---

## 7. Measured Performance & Verification Results

- **Production Build**: `15/15` static routes built (`next build`).
- **Automated Checks (post-final edit)**:
  - `pnpm format:check` — exit `0`
  - `pnpm typecheck` — exit `0`
  - `pnpm lint` — exit `0` (`0` errors)
  - `pnpm test` — exit `0` (`12` files, `38/38` unit tests passed)
  - `pnpm build` — exit `0`
  - `pnpm exec playwright test tests/e2e/hero.spec.ts tests/e2e/preview-system.spec.ts tests/accessibility/home.a11y.spec.ts --workers=2` — exit `0` (`14/14` passed, including mid-transition stop-scroll settling, rapid reversal, zero `ChapterProgressRail` bounding-box overlap at `1024..1440px`, `/work/*` navigation + browser Back, `MediaInspector` Escape + focus restore, `320..1440px` zero overflow, Reduced Motion stacked mode, and Axe WCAG 2.2 AA).

### Remaining Limitations
- Final creative approval of visual quality, hardware realism, and motion pacing requires human review of `/prototype/hero` and `/work/*` screenshots/recordings.
- Headless Chromium E2E timings do not substitute for real mobile hardware profiling.
