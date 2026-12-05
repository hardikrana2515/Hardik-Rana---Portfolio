# PRT-B.4 — Interactive Engineering Visualization Research

**Date**: 2026-12-05  
**Scope**: Research and architecture specification only (no portfolio source-code modifications, no new dependencies).  
**Integration Targets**: `[data-prt-b4-slot="nuvora"]`, `[data-prt-b4-slot="talkyy"]`, `[data-prt-b4-slot="wordloom"]` inside `src/components/work/ProjectDetailPage.tsx`.

---

## 1. Verified Rendering Technology of Reference Websites

Both reference websites were inspected in headless Chromium (`1440×900`) by querying live DOM nodes, `<canvas>` contexts, `<svg>` geometries, network script responses, and bundle signatures.

### Reference A — Designed to Scale (`https://designedtoscale.app/#/request-lifecycle/6`)
- **Verified Renderer**: **Pure inline SVG (`<svg class="stage-svg">`)** inside an Astro static shell (`_astro/ProUpgrade.astro...js`) driven by custom JavaScript (`assets/classroom-3b2131bc13.js`).
- **Canvas / WebGL Usage**: `0` `<canvas>` elements (`canvasCount: 0`). No WebGL, Three.js, or React Three Fiber.
- **Observed SVG Structure**: `145` total `<svg>` elements on page; the primary interactive stage is a single inline `<svg class="stage-svg" viewBox="-281.67 -216.69 746.4 497.6">` (`804×536px` rendered) containing `54` `<path>` elements and `48` `<g>` groups, with `0` SMIL `<animateMotion>`/`<animate>` tags.
- **Bundle Signatures**: `three: false`, `r3f: false`, `gsap: false`, `framerMotion: false`, `konva: false`, `d3: false`, `mermaid: false`.

### Reference B — Protocol Explorer (`https://protocol-explorer-alpha.vercel.app/`)
- **Verified Renderer**: **Pure inline SVG** inside a Vite-built vanilla/custom bundle (`assets/index-CsSDR2OZ.js`, `hasReact: false`).
- **Canvas / WebGL Usage**: `0` `<canvas>` elements (`canvasCount: 0`). No WebGL, Three.js, or React Three Fiber.
- **Observed SVG Structure**:
  - **Network Topology View**: `<svg class="network" viewBox="59.00 -3.32 850.66 628.18">` (`827×610px` rendered, `63` `<path>` elements, `76` `<g>` groups).
  - **Sequence View**: `<svg class="seq-svg" viewBox="0 0 960 493">` (`827×425px` rendered, `7` `<path>` elements, `17` `<g>` groups).
  - `0` SMIL `<animateMotion>` tags.
- **Bundle Signatures**: `three: false`, `r3f: false`, `gsap: false`, `framerMotion: false`, `konva: false`, `d3: false`, `mermaid: false`.

---

## 2. Supporting Evidence & Remaining Unknowns

- **Evidence**:
  - Live `document.querySelectorAll("canvas").length === 0` on both sites.
  - Both isometric node scenes use negative/offset `viewBox` SVG coordinates (`-281.67 -216.69 746.4 497.6` and `59.00 -3.32 850.66 628.18`) with grouped `<g>` isometric paths.
  - Playback controls observed directly in DOM:
    - Reference A: `Pause`/`Play`, `Replay step`, numbered step buttons (`1 Open the page` … `6 Response`, `10 Recap`), and next-lesson link.
    - Reference B: `SEQUENCE` view toggle, `PLAY`, `STEP`, `RESET`, and clickable protocol stage cards.
- **Remaining Unknowns**:
  - Because `classroom-3b2131bc13.js` and `index-CsSDR2OZ.js` are minified production bundles, internal helper names (e.g., whether packet travel uses `SVGPathElement.getPointAtLength()` inside `requestAnimationFrame` vs CSS offset-path) are not human-readable without full decompilation. Paid lessons beyond `#/request-lifecycle/6` on Reference A were intentionally not accessed.

---

## 3. Visualization Mechanism Analysis

1. **Isometric Appearance via 2D SVG Projection**: Both references achieve crisp 3D-like depth using 2D isometric SVG vector paths (top/left/right faces shaded in 3 value steps) rather than WebGL meshes. Result: infinite sharpness at any DPI, tiny asset weight, and direct DOM `<g>` hit-testing.
2. **Connection Geometry & Packet Travel**: Orthogonal/isometric connector `<path>`s link node anchors. Active stages highlight the relevant path (`stroke` color/width + `stroke-dasharray` flow) and move a labeled packet indicator along the path.
3. **Component Highlighting & Processing States**: Active source and destination `<g>` nodes elevate slightly (`translateY(-2px..4px)`), brighten their perimeter stroke, and show a concise status badge while inactive nodes dim.
4. **Synchronized Topology + Sequence Views (Reference B)**: Both views read from the same step index and scenario state, allowing users to inspect either spatial network hops or vertical time-ordered request/response lifelines.

---

## 4. Alternative Technology Comparison

| Approach | Visual Sharpness | Bundle Impact | Accessibility (DOM/ARIA) | Magnetic Carbon Coexistence | Complexity |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Inline Isometric SVG + GSAP (`MotionPathPlugin` / `DrawSVGPlugin` / `getPointAtLength`)** | **Infinite vector crispness** | **0 KB new deps** (`gsap` + plugins already installed) | **Native** (`<g role="button" tabindex="0">`, `aria-label`, live regions) | **Zero extra WebGL contexts** | Low–Medium |
| **Canvas 2D** | DPI-scaled (`devicePixelRatio` manual) | 0 KB | Requires parallel hidden DOM mirror | Safe | Medium |
| **Native WebGL2** | Shader-dependent | 0 KB | Poor (no DOM nodes) | Competes for GPU context | High |
| **Three.js / React Three Fiber** | Real 3D | **+150–250 KB+ gzipped** | Poor without heavy overlay | Extra WebGL context + shader overhead | Very High |

---

## 5. Original Creative Directions (Black, Carbon, Ivory & Brass)

- **Direction A — Industrial Isometric Hardware**: Tactile isometric Carbon-slate hardware blocks (`#131414` / `#1b1c1a` / `#272824` three-plane shading) with machined `#c7a66b` Brass rims, recessed status LEDs, and Brass packet capsules.
- **Direction B — Technical Blueprint & Wireframe**: Crisp `1px` architectural wireframe nodes (`#454840` hairlines) on `#080908` ground with monospace coordinate ticks and Brass active traces.
- **Direction C — Hybrid Isometric Material + Technical Conduit Paths (Recommended)**: Combines Direction A's solid three-plane Carbon isometric nodes (Laptop, Smartphone, FastAPI/Express, Redis, MongoDB, Crypto Worker, Groq, Cloudinary, WebRTC Peer) with Direction B's precision `1px` architectural conduit tracks, Brass active signal flow, and a toggleable Sequence Lifeline drawer/tab.
- **Direction D — Real 3D Environment**: **Rejected** — violates the zero-new-dependency constraint and adds unnecessary WebGL/bundle weight when both reference benchmarks prove 2D isometric SVG delivers superior clarity.

---

## 6. Recommended Rendering & Simulation Architecture

- **Renderer**: **Inline Isometric SVG (`viewBox="0 0 960 520"`)** + **GSAP** (`MotionPathPlugin` for exact packet travel along `<path>` conduits, `DrawSVGPlugin` or `stroke-dashoffset` for directional trace drawing) + optional **Sequence View** SVG/HTML synchronized to the same state machine.
- **Data-Driven Separation**:
  1. `FlowScenarioDefinition` (verified steps, nodes, edges, success/failure branches, synthetic payloads, source citations).
  2. `useFlowSimulation` controller (`scenarioId`, `stepIndex`, `isPlaying`, `branchMode`, `selectedNodeId`) — logical state updates immediately and deterministically; GSAP animates visuals to match without tying state correctness to `onComplete`.
  3. `IsometricTopologySvg` (reusable Carbon & Brass isometric node primitives + animated packet capsule + clickable/focusable `<g>` nodes).
  4. `SequenceLifelineView` (optional toggle matching Reference B for time-ordered request/response inspection).
  5. `FlowControlBar` & `FlowInspectorPanel` (Scenario selector, `Prev` / `Next`, `Play` / `Pause`, `Replay Step`, `Reset`, synthetic packet payload inspector, and source-verified explanation).

---

## 7. Interaction, Responsive, Accessibility & Performance Strategy

- **Interaction**: Explicit click-based controls (`Scenario Tabs`, `Play/Pause`, `Prev/Next`, `Replay Step`, `Reset`, `Topology / Sequence` toggle, plus clickable nodes and synthetic packet inspector). Native vertical scroll is never captured.
- **Responsive**: Desktop renders full horizontal isometric topology (`viewBox="0 0 960 520"`); Mobile (`< 768px`) switches to a compact vertical topology or clean step-card + mini-conduit view so labels remain ≥12px readable without horizontal overflow.
- **Accessibility**: Keyboard-navigable SVG nodes (`tabindex="0"`, `Enter`/`Space` inspect), `aria-live="polite"` stage narration, `prefers-reduced-motion` instant state jumps without continuous packet loops, and semantic `<dl>`/`<pre>` packet payload readouts.
- **Performance**: Lazy-load (`next/dynamic` or viewport-triggered initialization) per `/work/<slug>` route so homepage `/` and `/prototype/hero` pay **0 KB** extra JS; suspend any active playback timer via `IntersectionObserver` when scrolled offscreen; zero live network calls or database mutations.

---

## 8. Dependency & Final Implementation Recommendation

- **Dependency Recommendation**: **Zero new npm dependencies.** `gsap@^3.15.1` (including `MotionPathPlugin` and `DrawSVGPlugin`) is already installed in `package.json` and pre-wired in `src/motion/gsap-client.ts`.
- **Final Recommendation**: Implement **Direction C (Hybrid Carbon & Brass Isometric SVG + GSAP `MotionPathPlugin`/`DrawSVGPlugin` + Optional Sequence View)** inside `[data-prt-b4-slot={project.id}]` on `/work/nuvora`, `/work/talkyy`, and `/work/wordloom`, driven by the source-verified scenario definitions in `docs/prt-b-4-project-flow-specification.md`.
