# PRT-B.2 — Premium Device Presentation & Cinematic Product Preview Report

**Branch**: `prt-b-2-device-preview`  
**Recoverable Checkpoint**: `65fc3eb` (`chore(prt-b-1): checkpoint final Magnetic Carbon & 31 project media assets`)  
**Prototype Route**: `/prototype/hero`  
**Status**: Implementation and automated verification complete; awaiting human creative review.

---

## 1. Final Selected Media Inventory (31 Assets)

All 31 original files in `public/media/projects/{nuvora,talkyy,wordloom}/` are preserved untouched. High-resolution PNG captures (22 files totaling `6,385.0 KB`) were non-destructively converted to `quality=86, method=6` WebP derivatives inside `optimized/` (`1,186.5 KB`, **81.4% reduction**).

| Project | Count | Original Assets | Intrinsic Dimensions & Aspect Ratios |
| :--- | :---: | :--- | :--- |
| **Nuvora** | 9 | `nuvora-chat-desktop.webp`, `nuvora-chat-mobile.webp`, `nuvora-ai-response-desktop.png`, `nuvora-ai-response-mobile.png`, `nuvora-usage-analytics.webp`, `nuvora-daily-monthly-quota.png`, `nuvora-account-managment.png`, `nuvora-icon-512.png`, `nuvora-logo-light.svg` | Desktop `1024×528` (`1.939`), `1903×962` (`1.978`); Mobile `468×848` (`0.552`), `450×817` (`0.551`); Analytics `980×1024` (`0.957`); Quota `1392×486` (`2.864`); Account `1915×1575` (`1.216`); Icon `512×512`; Logo `340×80` |
| **Talkyy** | 13 | `talkyy-group-conversation.png`, `talkyy-mobile-conversation.png`, `talkyy-direct-conversation.png`, `talkyy-mobile-friendlist.png`, `talkyy-poll-voice.png`, `talkyy-media-share.png`, `talkyy-group-call.png`, `talkyy-voice-call.png`, `talkyy-account-managment.png`, `talkyy-account-security.png`, `talkyy-horizontal-clean.webp`, `talkyy-symbol-transparent.webp`, `talkyy-office-banner.webp` | Desktop `1917×961` (`1.995`), `1916×968` (`1.979`), `1911×955` (`2.001`), `1907×953` (`2.001`), `1717×970` (`1.770`); Calling `1917×971` & `1917×965`; Mobile `457×832` (`0.549`), `451×826` (`0.546`); Brand `960×345`, `360×377`, `1200×400` |
| **Wordloom** | 9 | `wordloom-desktop-landing-page.png`, `wordloom-mobile-landing-page.png`, `wordloom-article-descovery-page.png`, `wordloom-desktop-article-view.png`, `wordloom-mobile-article-view.png`, `wordloom-article-editor.png`, `wordloom-acount-manageement.png`, `wordloom-icon.webp`, `wordloom-logo.webp` | Desktop `1887×847` (`2.228`), `1890×967` (`1.954`), `1870×948` (`1.973`); Mobile `465×797` (`0.583`), `467×828` (`0.564`); Editor `1920×1544` (`1.244`); Account `1920×1672` (`1.148`); Brand `320×320`, `480×320` |

**Audit outcome**: Edge-pixel inspection confirmed zero unintended browser capture borders (`(16,17,20)` and `(16,23,36)` edges belong to native dark UI backgrounds). Owner-confirmed demonstration identities are preserved without blurring; calling screenshots preserve authentic camera-off states.

---

## 2. Device Design Decisions & Screenshot Fitting Strategy

- **DV-01 (`BrowserFrame`)**: Machined `1px` Carbon-Brass enclosure with restrained 28px header bar, muted Carbon/Brass indicators (no macOS traffic lights), and `aspectRatio: "${width} / ${height}"` viewport container.
- **DV-02 (`SmartphoneFrame`)**: Precision `7px` dark chassis with `1px` metallic rim highlight, side hardware keys, `19px` inner screen radius, and zero obstructive camera cutouts/notches.
- **DV-04 (`FeaturePresentation`)**: Purpose-built presentations for non-standard aspect ratios:
  - **Analytics Layered** (`Nuvora`): Pairs `980×1024` usage breakdown beside `1392×486` quota ribbon without squeezing into 16:9.
  - **Dual-Client Bridge** (`Talkyy Desktop`): Explicitly frames `talkyy-direct-conversation.png` with `Client A · Sender ⇄ SOCKET.IO + AES-256 ⇄ Client B · Receiver` bar.
  - **Calling Switcher** (`Talkyy Calling`): Interactive toggle between `talkyy-group-call.png` (Camera-Off state) and `talkyy-voice-call.png` with geometric center-iris reveal.
  - **Scrollable Editorial Folio** (`Nuvora Account`, `Wordloom Create`, `Wordloom Account`): Preserves tall `1.15–1.24` captures inside a scrollable `460px` folio viewport with full-size modal inspection.
- **Zero `object-fit: cover`**: Every application screenshot uses `object-fit: contain` inside an exact intrinsic `aspect-ratio` container, preventing cropping, stretching, or letterboxing.

---

## 3. Shared-Element Architecture & Transition Mechanisms

Implemented in `src/lib/preview-media.ts` and `src/components/preview/ProjectPreviewStage.tsx`:
- **Device Identity vs. Scene Identity**: Persistent `data-flip-id` keys (`${projectId}-desktop`, `${projectId}-mobile`) allow `gsap/Flip` to physically glide, scale, and re-orient the same device frames between `Overview`, `Desktop`, `Mobile`, `Intelligence`, and `Read`.
- **Directional Geometric `clip-path` + Project Personalities**:
  - **Nuvora** (`0.52s`, `power3.inOut`): Angled architectural chamfer (`polygon(0% 0%, 10% 0%, 0% 100%, 0% 100%)` forward / mirrored reverse).
  - **Talkyy** (`0.48s`, `power3.out`): Opposing lateral energy + directional polygon sweep, plus center-iris convergence (`polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)` → full) for Calling mode switches.
  - **Wordloom** (`0.58s`, `power2.inOut`): Vertical editorial folio curtain (`inset(0% 0% 100% 0%)` forward / `inset(100% 0% 0% 0%)` reverse).
- **Interruption & Input Safety**: Rapid repeated clicks increment a `transitionTokenRef`, kill in-flight GSAP/Flip timelines, pre-decode incoming media (`img.decode()` with `180ms` timeout guard), and resolve cleanly. Supports `ArrowLeft`/`ArrowRight`/`Home`/`End` tab navigation, `Prev`/`Next` controls, and horizontal touch swipe (`|dx| > 44` and `|dx| > |dy| * 1.4`) without capturing vertical page scroll.
- **Full-Size Inspector (`MediaInspector`)**: Accessible `role="dialog"` modal with `Escape` dismissal (capture-phase listener), `Tab` focus trapping, and focus restoration to the invoking trigger.

---

## 4. Creative Alternatives Investigated & Rejected

1. **Rejected — Static Scroll-Opacity Fade on Whole Exhibition Containers**: Initial `opacity: 0.4–0.55` on `[data-exhibition-stage]` caused Axe WCAG 2.2 AA contrast failures (`3.19:1`) on offscreen tab labels; replaced with transform-only ScrollTrigger entry (`y`) keeping full `100%` text contrast at all scroll positions.
2. **Rejected — Generic 16:9 Uniform Screenshot Boxes**: Would have clipped tall account/editor views and squished `980×1024` analytics; replaced with DV-04 purpose-built compositions.
3. **Rejected — Glassmorphism Overlays**: Excluded per `AS-04`; replaced with solid Carbon (`#0b0c0b` / `#131413`) and machined Brass hairlines.

---

## 5. Measured Performance & Automated Verification

- **Asset Optimization**: `22` PNGs reduced from `6,385.0 KB` to `1,186.5 KB` WebP (`-81.4%`); adjacent-scene selective pre-decoding avoids eager loading all 31 assets at initial paint.
- **Production Build JS**: `14` static JS chunks totaling `865 KB` uncompressed across all built routes (`.next/static/chunks/*.js`).
- **Automated Checks (post-final edit)**:
  - `pnpm format:check` — exit `0`
  - `pnpm typecheck` — exit `0`
  - `pnpm lint` — exit `0` (`0` errors, `12` `@next/next/no-img-element` warnings)
  - `pnpm test` — exit `0` (`12` files, `38/38` unit tests passed)
  - `pnpm build` — exit `0` (`12/12` static routes built)
  - `pnpm exec playwright test tests/e2e/hero.spec.ts tests/e2e/preview-system.spec.ts tests/accessibility/home.a11y.spec.ts --workers=2` — exit `0` (`12/12` passed, including Axe WCAG 2.2 AA scan, `320px..1440px` zero overflow, `MediaInspector` Escape + focus restore, Reduced Motion, and all Nuvora/Talkyy/Wordloom modes).

### Remaining Limitations
- Human visual review of rendered `/prototype/hero` screenshots/video recordings is required for final creative sign-off.
- Frame pacing is verified in headless Chromium E2E playback; real mobile hardware testing remains part of final gate sign-off.
