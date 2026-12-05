# PRT-B.3 — Cinematic Pinned Project Exhibition & Dedicated Project Experiences Report

**Branch**: `prt-b-3-pinned-exhibition`  
**Recoverable Checkpoint**: `e98c547` (`chore(prt-b-2): checkpoint complete PRT-B.2 device preview system`)  
**Routes**: `/prototype/hero`, `/work/nuvora`, `/work/talkyy`, `/work/wordloom`  
**Status**: Implementation and automated verification complete; awaiting human creative review.

---

## 1. Reference Analysis & Exhibition Layout Decisions

- **Selected Work Pattern**: Replaced the three long, dashboard-heavy homepage project sections with one persistent **Selected Work** exhibition (`src/components/exhibitions/SelectedWorkExhibition.tsx`).
- **Editorial Proportions**: Desktop exhibition uses a `36% / 64%` (`0.36fr / 0.64fr`) asymmetric grid:
  - **Left Column**: `Selected Work · 01 / 03` eyebrow, project selector (`01 Nuvora`, `02 Talkyy`, `03 Wordloom`), project number, category, display title, role, concise summary, `View Project →` (`/work/<id>`), and `Visit Site ↗`.
  - **Right Column**: Dominant unified `LaptopFrame` + foreground `SmartphoneFrame` wrapped inside a single native `<Link href="/work/<id>">` (`data-pointer-pill-label="VIEW PROJECT"`) with zero nested buttons.
- **Homepage Decluttering**: Removed preview mode tabs, RequestState/Signal/Publishing interactive buttons, long technical paragraphs, commit annotations, excessive tech badges, and Inspect buttons from the homepage exhibition, preserving and relocating all detailed engineering evidence to `/work/nuvora`, `/work/talkyy`, and `/work/wordloom`.

---

## 2. Scroll Timeline Architecture & Choreography

- **Desktop Pinned ScrollTrigger (`>= 1024px`, `mode !== "reduced"`)**:
  - Single master `ScrollTrigger` pinning `[data-selected-work-stage="pinned"]` (`start: "top 6%"`, `end: "+=240%"`, `scrub: 0.35`, `anticipatePin: 1`, `invalidateOnRefresh: true`).
  - Deterministic normalized progress segments:
    - `0.00 – 0.24`: **Nuvora** readable hold
    - `0.24 – 0.38`: **Nuvora → Talkyy** transition (editorial text vertical mask + directional `clip-path: polygon(...)` wipe on persistent laptop & smartphone screens + subtle `-4px → 0` stage settle)
    - `0.38 – 0.62`: **Talkyy** readable hold
    - `0.62 – 0.76`: **Talkyy → Wordloom** transition
    - `0.76 – 1.00`: **Wordloom** readable hold → natural unpin
  - **Forward & Reverse Coherence**: Scrubbing directly on the unified timeline guarantees continuous, interruption-free forward and reverse transitions at any scroll speed.
  - **Active State & Rail Sync**: `onUpdate` derives `activeIndex` deterministically (`p < 0.31 ? 0 : p < 0.69 ? 1 : 2`), keeping `<Link href>`, `aria-hidden` on inactive text layers, and `ChapterProgressRail` synchronized. Direct project selection scrolls smoothly to the project's hold center (`0.12`, `0.50`, `0.88`).

---

## 3. Device Construction & Project-Specific Compositions

- **DV-05 `LaptopFrame`** (`src/components/preview/LaptopFrame.tsx`): Machined Carbon-Brass display lid, restrained top bezel camera dot, exact aspect-ratio viewport supporting multi-layer scrubbed `clip-path` screens, physical hinge bar, angled `rotateX(58deg)` keybed/trackpad deck, and chamfered lower chassis lip with thumb recess. Zero commercial branding.
- **Combined Overview (`CombinedDeviceShowcase.tsx` & `SelectedWorkExhibition`)**: Dominant laptop anchored with foreground `SmartphoneFrame` at `bottom: -4%; right: 0` (`perspective(900px) rotateY(-4deg) rotateX(2deg)`), overlapping only the lower-right corner without obscuring primary navigation or chat threads.
- **Project Media Pairings**:
  - **Nuvora**: `nuvora-chat-desktop.webp` + `nuvora-chat-mobile.webp`
  - **Talkyy**: `talkyy-group-conversation.png` (optimized `.webp`) + `talkyy-mobile-conversation.png` (optimized `.webp`)
  - **Wordloom**: `wordloom-desktop-landing-page.png` (optimized `.webp`) + `wordloom-mobile-landing-page.png` (optimized `.webp`)

---

## 4. Dedicated Project Pages (`/work/nuvora`, `/work/talkyy`, `/work/wordloom`)

Implemented via reusable `ProjectDetailPage.tsx` (`src/lib/work-projects.ts`):
- Includes Project Hero, `CombinedDeviceShowcase` overview, Purpose, complete reused PRT-B.2 `ProjectPreviewStage` (6 Nuvora / 7 Talkyy / 7 Wordloom modes + `MediaInspector`), Core Features, Tech Stack, System Architecture Overview (with `[data-prt-b4-slot={id}]` boundary reserved for PRT-B.4), Technical Decisions, Challenges & Solutions, Verified Outcomes, `Visit Site`, `GitHub Repository`, `Back to Selected Work` (`/prototype/hero#<id>`), and `Previous / Next` project navigation.
- **Live Exploration**: External `Visit Site` links open each deployed Vercel application directly in a new tab (`rel="noreferrer"`), avoiding fragile iframe framing blocks or auto-triggered requests.

---

## 5. Responsive & Reduced-Motion Behavior

- Below `1024px` or under `prefers-reduced-motion: reduce`, `SelectedWorkExhibition` automatically renders `[data-selected-work-stage="stacked"]` — an unpinned, native-scrolling editorial list exposing all three projects, their combined device previews, and all actions without trapping touch scroll.

---

## 6. Rejected Experiments

1. **Rejected — Timer/Click-Driven Timeline Inside Pinned Scroll**: Would desynchronize during fast scrollbar drags or reverse scrolling; replaced with a single scrubbed GSAP `ScrollTrigger` timeline.
2. **Rejected — Nesting Inspect Buttons Inside Clickable Preview `<Link>`**: Violates interactive HTML semantics and accessibility; relocated `MediaInspector` exclusively to `/work/<slug>`.

---

## 7. Measured Performance & Verification Results

- **Production Build**: `15/15` static routes prerendered (`next build`).
- **Static JS Chunks**: Measured via `.next/static/chunks/*.js` (see command output).
- **Automated Checks (post-final edit)**:
  - `pnpm format:check` — exit `0`
  - `pnpm typecheck` — exit `0`
  - `pnpm lint` — exit `0` (`0` errors)
  - `pnpm test` — exit `0` (`12` files, `38/38` unit tests passed)
  - `pnpm build` — exit `0` (`15/15` static routes)
  - `pnpm exec playwright test tests/e2e/hero.spec.ts tests/e2e/preview-system.spec.ts tests/accessibility/home.a11y.spec.ts --workers=2` — exit `0` (`12/12` passed in `27.7s`), verifying pinned progression & reverse, `/work/nuvora` → `/work/talkyy` → `/work/wordloom` navigation, browser Back, `Back to Selected Work`, `MediaInspector` Escape + focus restore, `320px..1440px` zero overflow, Reduced Motion stacked mode, and Axe WCAG 2.2 AA.

### Remaining Limitations
- Visual fidelity, scroll pacing feel, and laptop/smartphone proportions await human creative review via `/prototype/hero` and `/work/*` screenshots/recordings.
- PRT-B.4 animated engineering flow experiences remain intentionally deferred behind `[data-prt-b4-slot]`.
