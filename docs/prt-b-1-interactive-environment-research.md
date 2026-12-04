# PRT-B.1 — Advanced Interactive Environment Research

**Status**: **COMPLETE** (Research & comparative architecture study only; zero portfolio source files modified; awaiting human creative selection)  
**Date**: 2026-12-04

---

## 1. Reference Website & Component Inventory

| Reference | Direct URL | Category | Source / License |
|---|---|---|---|
| **Umoh Samuel Portfolio** | [umohsg.com](https://www.umohsg.com/) | Spatial / Generative Portfolio | Closed-source Nuxt site ([github.com/umohsamuel](https://github.com/umohsamuel)) |
| **Framer Interactive Wave** | [framer.university/resources/interactive-wave-background-in-framer](https://framer.university/resources/interactive-wave-background-in-framer) | Interactive Line Field | Free Framer component ([InteractiveWaveBackground_prod.js](https://framerusercontent.com/modules/yJCbmrzocnalcnR18FtX/aTrNn6wVvYUGEHHVuYG1/InteractiveWaveBackground_prod.js)) |
| **React Bits — Backgrounds** | [reactbits.dev/c/backgrounds](https://reactbits.dev/c/backgrounds) | Shader & Canvas Collection | MIT + Commons Clause ([DavidHDev/react-bits](https://github.com/DavidHDev/react-bits)) |
| **React Bits — Grid Distortion** | [reactbits.dev/backgrounds/grid-distortion](https://reactbits.dev/backgrounds/grid-distortion) | Native WebGL Texture Field | MIT + Commons Clause ([GridDistortion.jsx](https://raw.githubusercontent.com/DavidHDev/react-bits/main/src/content/Backgrounds/GridDistortion/GridDistortion.jsx)) |
| **React Bits — Waves** | [reactbits.dev/backgrounds/waves](https://reactbits.dev/backgrounds/waves) | WebGL2 Velocity Field | MIT + Commons Clause ([Waves.jsx](https://raw.githubusercontent.com/DavidHDev/react-bits/main/src/content/Backgrounds/Waves/Waves.jsx)) |
| **21st.dev Backgrounds** | [21st.dev](https://21st.dev/) | Multi-author React Registry | Per-component (MIT / community) |
| **Aceternity UI Backgrounds** | [ui.aceternity.com/background](https://ui.aceternity.com/background) | SVG Beams, Grids, Shaders | Free/Pro SaaS-oriented React snippets |
| **Kokonut UI Backgrounds** | [kokonutui.com/docs/backgrounds](https://kokonutui.com/docs/backgrounds) | Paths, Topo & Halftone Fields | Open-source shadcn-compatible blocks |
| **Codrops — Reactive Depth** | [tympanus.net/codrops/2026/02/17/reactive-depth-building-a-scroll-driven-3d-image-tube-with-react-three-fiber/](https://tympanus.net/codrops/2026/02/17/reactive-depth-building-a-scroll-driven-3d-image-tube-with-react-three-fiber/) | R3F Scroll-Driven 3D Tube | Codrops tutorial / demo |
| **Codrops — Magnetic Commerce** | [tympanus.net/codrops/2026/07/21/magnetic-commerce-building-the-dash-creative-website/](https://tympanus.net/codrops/2026/07/21/magnetic-commerce-building-the-dash-creative-website/) | WebGL Cursor-Distorted Plane | Codrops case study (GSAP + Webflow + WebGL) |

---

## 2. Observed Interactive Behavior

- **`umohsg.com`**: A single fullscreen `<canvas>` evolves across the page—from a portrait halftone dot-matrix in the preloader to a botanical sculpture in the hero and a subtle project backdrop on scroll—paired with a right-edge vertical tick-ruler `<canvas>` (`20×424`) and a `VIEW` floating pill.
- **Framer `InteractiveWaveBackground`**: Parallel wave lines drift organically via 2D noise and part/ripple away from pointer velocity (`Math.max(175, smoothVelocity)`), recovering elastically with damped spring oscillation.
- **React Bits `GridDistortion` & `Waves`**: `GridDistortion` deforms an underlying surface grid locally under the cursor with ripple decay and subtle chromatic separation; `Waves` renders high-density instanced lines warped by a 2D velocity field (`uField`) that shifts color (`uColor → uAccent`) based on kinetic energy (`vEnergy`).
- **Kokonut UI / Aceternity / 21st.dev**: Offer `Topo` contour maps, `Background Beams`, and `Halftone` membranes, though many default to bright neon/SaaS aesthetics unless heavily stripped back.

---

## 3. Verified Implementation Mechanisms

- **Framer `InteractiveWaveBackground_prod.js` (`11.8 KB` inspected text)**:
  - **Mechanism**: Inline **SVG `<path>`** elements updated on `requestAnimationFrame` (zero Three.js/GSAP dependency).
  - **Math**: Seeded 2D **Simplex Noise** (`createNoise2D`) + pointer velocity spring (`velocity = (velocity - cursor * 0.01) * 0.95`, clamped `±50px`).
  - **Safeguards**: Suspends on `IntersectionObserver`, `document.visibilityState`, and `prefers-reduced-motion`.
- **React Bits `Waves.jsx` (`24.3 KB` inspected)**:
  - **Mechanism**: **Zero-dependency Native WebGL2 (`#version 300 es`)** instanced line strips.
  - **Math**: Perlin noise base + `sampler2D uField` bicubic velocity lookup + `tanh(size / uLimit)` bounded displacement + `vEnergy` accent heat + `smootherstep` viewport edge fade.
- **React Bits `GridDistortion.jsx` (inspected)**:
  - **Mechanism**: **Zero-dependency Native WebGL** fullscreen quad reading a `Float32Array` simulation texture (`uField`) updated on CPU from pointer deltas and radial ripples (`uChroma`, `uSoftness`, `uReveal`).
- **Codrops Reactive Depth / Magnetic Commerce (published summaries)**:
  - **Mechanism**: Custom GLSL vertex/fragment UV remapping, inertial damping, and scroll-synchronized DOM overlays (R3F/Three.js in *Reactive Depth*; GSAP + native WebGL in *Magnetic Commerce*).

---

## 4. Source-Code & Licensing Availability

- **`umohsg.com`**: Closed-source portfolio (`_nuxt` production bundle only); public GitHub projects live at `github.com/umohsamuel`.
- **Framer `InteractiveWaveBackground`**: Publicly readable ES module (`InteractiveWaveBackground_prod.js`) for Framer; free resource from Framer University.
- **React Bits (`GridDistortion`, `Waves`)**: Full source in `DavidHDev/react-bits` under **MIT + Commons Clause** (free to adapt in personal/commercial portfolios; cannot be resold as a UI kit).
- **Zero-dependency principle**: Both `GridDistortion` and `Waves` prove that **native WebGL2 requires 0 KB of external library dependencies** (no Three.js needed!).

---

## 5. Visual Strengths & Weaknesses

| Approach | Visual Strengths | Visual Weaknesses / Risks |
|---|---|---|
| **SVG Wave Lines (Framer)** | Razor-sharp vector lines, simple spring feel | CPU string-building per frame if >40 lines; can look like generic SaaS wave lines |
| **Native WebGL2 Velocity Field (`Waves`)** | Silky 60fps instanced lines, energy-to-Brass heat (`vEnergy`), crisp `fwidth()` AA | Overused if styled as plain horizontal waves |
| **Native WebGL Deformable Plane (`GridDistortion`)** | Tactile physical "material" feel; pointer creates genuine local bulge/depression | Needs rich underlying texture/relief so distortion is visible on `#020202` / `#131414` |
| **Halftone Sculpture (`umohsg.com`)** | Iconic, unmistakable focal identity | Already used by `umohsg.com`; copying a dot-matrix portrait would feel derivative |

---

## 6. Portfolio Compatibility (`CD-1.0` & `P06` Integration)

- **Mandatory Constraints**: Must preserve `#020202` studio black around `P06`, Carbon (`#131414`) & Brass (`#C7A66B`), `M02 → HARDIK RANA`, native scroll, `<= 200 KB` initial JS, and `Full / Adaptive / Reduced` modes.
- **Immediate Elimination**: Bright neon gradients, cyberpunk glows, random floating tech icons, and repetitive `+` grids clash with *Industrial Cinema* and risk washing out `P06`.
- **Key Insight**: Whatever surface we choose must **recede to near-zero around `P06`'s facial/rim-light zone** in the hero, and **evolve meaningfully** as the user scrolls through `Nuvora` (structured intelligence), `Talkyy` (connected signals), and `Wordloom` (editorial architecture).

---

## 7. Performance & Implementation Considerations

- **JS Budget**: Native WebGL2 shader (`~6–10 KB` raw, `~2.5–4 KB` gzipped) or Canvas 2D (`~4 KB` gzipped) fits effortlessly inside our `<= 200 KB` compressed JS budget—unlike `Three.js` (`~150+ KB` gzipped).
- **DPR & Resolution**: Cap canvas DPR at `Math.min(devicePixelRatio, 1.75)` (or `1.5` on `adaptive` mobile) to prevent 3× mobile fill-rate spikes.
- **Lifecycle**: Pause `requestAnimationFrame` when `document.visibilityState !== "visible"` or pointer/physics settle to zero energy (idle suspension!), handle `webglcontextlost`/`webglcontextrestored`, and omit entirely in `reduced` mode with clean CSS `#020202 → #131414` fallback.

---

## 8. Comparative Assessment of Seven Candidate Directions

| ID | Direction | Visual Distinctiveness | Industrial Cinema Fit | Mobile & Budget Fit | Verdict |
|---|---|---|---|---|---|
| **BG-01** | **Elastic Wave Field** | Medium (becoming common) | Medium (if Brass-tinted & architectural) | High (WebGL2) / Medium (SVG) | Viable only if evolved beyond plain waves |
| **BG-02** | **Interactive Deformable Plane** | **High** (tactile surface physics) | **Very High** (dark brushed/machined Carbon plane) | **High** (native WebGL2 `~3 KB` gz) | **Top Contender** |
| **BG-03** | **Technology Symbol Field** | Low–Medium (risks generic dev trope) | Low (if floating logos) | High | **Reject standalone**; see Section 9 hybrid |
| **BG-04** | **Magnetic Material Surface** | **Very High** (viscous ferrofluid / machined metal response) | **Exceptional** (Carbon & Brass specular relief) | **High** (native WebGL2) | **Top Contender** |
| **BG-05** | **Sculptural Particle Formation** | High (if custom), but closely tied to `umohsg.com` | Medium-High | Medium (CPU/GPU particle count) | Risk of feeling derivative of `umohsg.com` |
| **BG-06** | **Architectural Shape Deformation** | **High** (monumental aperture planes/slits) | **Very High** (matches `MF-1.0` Aperture) | **Very High** (CSS/SVG/WebGL) | Strong supporting or hybrid layer |
| **BG-07** | **Hybrid Reactive Engineering Surface** | **Exceptional** | **Exceptional** | **High** (native WebGL2 + idle sleep) | **Top Contender** |

---

## 9. Hybrid Surface Exploration & Additional Concepts Discovered

### Technology Symbols: Embossed vs. Engraved vs. Symbol-Free
- **Floating/Independent Logos**: **Rejected** — violates `05-anti-slop-rules.md` and looks like a template developer portfolio.
- **Engraved Architectural Micro-Relief (`3%–5%` contrast)**: If React, Next.js, MongoDB, PostgreSQL, Python, FastAPI, and Redis marks are rendered into an **offscreen monochrome SDF/heightmap texture** (engraved into a matte Carbon surface, only catching a subtle Brass specular edge when the pointer's deformation wave passes over them), they participate **physically** in the deformable material rather than floating on top!
- **Symbol-Free Deformable Material**: Even cleaner and more timeless—pure machined Carbon topographical/aperture contours with Brass energy highlights (`vEnergy`) and zero brand logos competing with `HARDIK RANA` or `Nuvora`/`Talkyy`/`Wordloom`.

### Additional Creative Concepts Discovered
- **BG-08: Machined Carbon Topographic Membrane (WebGL2 Heightfield)**: Inspired by Kokonut's `Topo` + ReactBits `GridDistortion`/`Waves`—ultra-fine matte Carbon contour lines / micro-grooves that **bulge, ripple, and catch a subtle Brass specular glint** under pointer velocity, morphing cleanly across chapters!
- **BG-09: Aperture Horizon Field (Scroll-Deformed Architectural Planes)**: Wide, ultra-subtle horizontal/vertical Carbon datum planes that shear and open like camera shutters as sections transition.

---

## 10. Three Strongest Recommendations

1. **Recommendation 1 (Primary): `BG-04 / BG-07` — Magnetic Carbon & Brass Deformable Material (`WebGL2` Heightfield)**
   - A dark, tactile machined-Carbon surface (`#020202 → #131414`) with fine micro-topographic grooves / aperture lines that deform locally under pointer velocity (`bulge + elastic recovery`), illuminating only the displaced ridge energy in subtle Brass (`#C7A66B`). Zero floating logos; optional ultra-faint engraved blueprint coordinates per section.
2. **Recommendation 2: `BG-02 / BG-08` — Deformable Architectural Contour Plane (`WebGL2` + `uField`)**
   - Procedural Perlin/Simplex contour lines warped by a persistent `Float32Array` velocity field (adapted from native WebGL2 `Waves`/`GridDistortion` math), transitioning from calm horizontal horizon in Hero → structured data columns in Nuvora → opposing interference waves in Talkyy → clean editorial rules in Wordloom.
3. **Recommendation 3: `BG-07 (Engraved Variant)` — Deformable Surface with Subtle Engraved Stack Relief**
   - Same WebGL2 deformable Carbon material as #1, but baking monochrome geometric marks (React, Next.js, FastAPI, MongoDB, Redis, PostgreSQL) into a low-contrast (`4%`) engraved normal/height map in the **exhibitions/capabilities** zone (excluded from Hero so `P06` stays pure) that catches Brass light only when deformed by the pointer.

---

## 11. Proposed Technical Architecture (Zero New Dependencies)

- **Rendering Engine**: Pure **Native WebGL2** (`<canvas>` with graceful `2D` or `#020202/#131414` static CSS fallback), `~4 KB` gzipped, **0 external npm packages**.
- **Simulation Loop**:
  - `Float32Array` velocity/displacement grid (`~48×28` cells) updated on pointer move & scroll velocity, decaying exponentially (`* 0.92`) and **auto-suspending `requestAnimationFrame`** when total kinetic energy `< ε` and pointer is idle!
  - `uSectionMix` uniform driven smoothly by `ScrollTrigger` / chapter position (`0 → 1 → 2 → 3`).
  - `uPortraitMask` uniform in Hero (`uSectionMix < 0.5`) keeping the `P06` focal ellipse 100% untouched `#020202`.
- **Context Loss**: Listen for `webglcontextlost` / `webglcontextrestored` cleanly; fall back silently to static Carbon canvas on failure.

---

## 12. Desktop, Mobile & Reduced Motion Strategies

- **Desktop (`Full Cinematic`)**: Full interactive WebGL2 deformable surface (`DPR <= 1.75`), pointer velocity bulge + elastic recovery, Brass `vEnergy` specular highlight, scroll-driven formation shifts across `Hero → Nuvora → Talkyy → Wordloom`, idle rAF sleep.
- **Mobile (`Adaptive Cinematic`)**: Lower-density contour/topographic field (`DPR <= 1.25`), **no fake cursor simulation**; responds gently to native scroll velocity (`scrollY` delta) and brief touch-tap ripple only if within `60fps` budget, or static subtle Carbon architectural texture on low-power devices.
- **Reduced Motion**: Canvas completely omitted (`return null`); static `#020202 → #131414` Carbon background with clean CSS hairline rules renders immediately.

---

## 13. Final Creative Recommendation

**Select Recommendation 1 (`BG-04 / BG-07` — Symbol-Free Magnetic Carbon & Brass Deformable Material via Native WebGL2)**, with **Recommendation 2's section-morphing contour geometry** layered into the shader!

- **Why**: It delivers the unmistakable *"WHOA, the whole surface is alive"* physicality of `umohsg.com` and Codrops' *Magnetic Commerce* without copying `umohsg.com`'s halftone portrait, without adding `150 KB` of `Three.js`, without cluttering the screen with floating tech logos, and while keeping `P06`, `M02 → HARDIK RANA`, and our Carbon & Brass identity 100% dominant.
- *(Optional toggleable experiment for `PRT-B.2`)*: We can also A/B-test an ultra-subtle `4%` engraved stack-relief pass strictly below the hero (never behind `P06`) if you want to compare symbol-free vs. engraved stack marks visually.

---

**Next Step**: Awaiting your selection of which direction (`Recommendation 1`, `2`, or `3` / engraved variant) to prototype in **PRT-B.2**.
