# PRT-B.4 — Chromatic Isometric Engineering Journey Refinement Report

## 1. Original Problems Identified
1. **Dashboard Complexity**: The prior explorer exposed 20 separate scenarios (`N-01`–`N-07`, `T-01`–`T-07`, `W-01`–`W-06`), an `Advanced` drawer, and permanent bottom `Stage Narrative` + `Packet & Node Inspector` cards, resembling a developer debugging dashboard rather than an accessible engineering showcase.
2. **Oversized Vertical Footprint**: With stacked headers, scenario tabs, large SVG heights, and permanent inspector cards, the explorer exceeded a single desktop viewport height.
3. **Small Monochromatic Wireframes**: The earlier `960 × 520` canvas rendered relatively small, angular, dark-outline components that lacked strong material contrast and recognizable hardware silhouettes.
4. **Thin Path-Only Animations**: Earlier motion relied heavily on moving a single text pill along a line without component-specific arrival reactions or distinct data object glyphs.

## 2. Consolidated Flagship Journeys
Each project page now presents **one** coherent flagship transaction with 8 human-readable stages (`PROJECT_FLOW_SCENARIOS`):
- **Nuvora — From Prompt to Intelligence** ([scenarios-nuvora.ts](file:///d:/React%20practice/Portfolio/src/lib/flow-explorer/scenarios-nuvora.ts)):
  1. Prompt Submitted → 2. Session & Rate Verified → 3. Conversation Lock Acquired → 4. Context Window Assembled → 5. Token Capacity Reserved → 6. Turn Checkpoints Saved → 7. Non-Streaming AI Generation → 8. Reconciled & Delivered.
- **Talkyy — From Message to Connection** ([scenarios-talkyy.ts](file:///d:/React%20practice/Portfolio/src/lib/flow-explorer/scenarios-talkyy.ts)):
  1. Message Composed → 2. Client-Side Encryption → 3. Authenticated HTTP Submission → 4. Authorization & Database Write → 5. Socket.IO Event Distribution → 6. Integrity Check & Decryption → 7. Message Appears in Chat → 8. Read Acknowledgement Returned.
- **Wordloom — From Thought to Publication** ([scenarios-wordloom.ts](file:///d:/React%20practice/Portfolio/src/lib/flow-explorer/scenarios-wordloom.ts)):
  1. Article Prepared → 2. Authenticated Submission → 3. Cover-Image Separation → 4. Cloudinary Upload & Cleanup → 5. Publication Validation → 6. MongoDB Persistence → 7. Created Publication Response → 8. Subsequent Discovery & Display.

## 3. Source Verification & Accuracy Corrections
- **Nuvora** (`hardikrana2515/LLM-Chatbot` @ `38487c0ed1210a4083de070cb3987f364e58dc52`): Explicitly states `enable_durable_reliability` defaults to `False` in `settings.py` and production activation is unverified; Groq execution is strictly non-streaming (`timeout=30s`, `max_retries=0`); idempotency keys help deduplicate retries without claiming universal duplicate immunity; context ceiling is `8,000` tokens (`1,000` output reserve, `200` safety margin, `5,000` summary trigger); Redis quotas are `50,000` daily / `500,000` monthly.
- **Talkyy** (`hardikrana2515/Live-Chat-app` @ `b01d17b302f3b12acbe8de87ee7b118e51edfc07`): Preserves CryptoJS `AES-256` + `HMAC-SHA256` in `encrypt.worker.js` (never mislabeled `AES-GCM`, which is noted only for server TOTP secrets); separates HTTP POST persistence from Socket.IO broadcast; notes Socket.IO emission does not guarantee receipt; keeps group rooms, Cloudinary media, and Google public STUN WebRTC calling (not a media relay) in contextual component disclosures rather than inserting a call into the text-message flow.
- **Wordloom** (`hardikrana2515/Noticia` @ `5af4e85cd13b3cbc531b0633c620f1123a867e27`): Verifies `Auth` middleware → `Multer` → `uploadOnCloudinary` + deterministic temp-file unlink → manual validation → `Note.create` → `201` response; explains the no-image path contextually; separates publishing from subsequent authenticated `GET /notes` discovery with client-side `PAGE_SIZE = 9` display slicing; invents no autosave, moderation, or server pagination.

## 4. Rounded SVG Illustration Construction & Color Palette
Implemented in [IsometricNodeArt.tsx](file:///d:/React%20practice/Portfolio/src/components/explorer/IsometricNodeArt.tsx) using curved SVG `<path>` geometry (`Q`/`A` rounded corners, curved plinth bevels, three-plane shading, specular rim highlights, and animatable `data-node-part` hooks):
- **Client Interfaces** (`laptop`, `smartphone`): Steel Blue (`#789FCB` highlight, `#4A6B8F` / `#334C67` / `#23364B` active faces).
- **API Processing** (`api`): Warm Amber (`#D4AD68` highlight, `#A88444` / `#785C2C` / `#523E1D` active faces).
- **Memory Infrastructure** (`redis`): Terracotta (`#C77C70` highlight, `#9E5C52` / `#734038` / `#4F2B25` active faces).
- **Persistent Storage** (`mongodb`): Jade Green (`#75B99A` highlight, `#528F73` / `#3A6853` / `#264738` active faces).
- **AI Processing** (`ai`): Muted Lavender (`#8D80B5` highlight, `#6C6091` / `#4D4469` / `#342E47` active faces).
- **Crypto & Media** (`crypto`, `media`): Mineral Cyan (`#70B6BE` highlight, `#4E8991` / `#366269` / `#244449` active faces).
- **Publication Feed** (`document`): Warm Ivory (`#EAE4D8`) sheet layered on Jade Green (`#75B99A`).

Inactive components retain their natural material hues at `opacity={0.8}` so every component stays recognizable without visual clutter.

## 5. Topology Layout, Scaling & Event-Driven Choreography
- **Scene Bounds**: Tightened SVG `viewBox` from `960 × 520` to `900 × 420` in [IsometricTopologySvg.tsx](file:///d:/React%20practice/Portfolio/src/components/explorer/IsometricTopologySvg.tsx), pairing larger native component geometry with zero-overlap node coordinates for each project and a restrained spatial reference grid.
- **Data Object Glyphs**: `PacketObjectGlyph` renders distinct icons for `encrypted`, `message`/`ack`, `image`, `document`/`publication`, `token`, and `request`/`response` capsules.
- **GSAP Choreography**: Each stage executes a finite, replayable timeline: edge draw-on (`strokeDashoffset → 0`), packet preparation + `power2.inOut` path traversal (`0.08 → 0.78`), arrival pulse ring (`arrivalRingRef`), and component-specific `data-node-part` processing animations (`layer-*` stagger on Redis/MongoDB/Document, `core` pulse on API/AI/Crypto/Media, `screen`/`led` response on clients).

## 6. Unified Viewport-Fit UI, Controls & Contextual Inspection
Implemented in [EngineeringExplorer.tsx](file:///d:/React%20practice/Portfolio/src/components/explorer/EngineeringExplorer.tsx) and [EngineeringExplorer.module.css](file:///d:/React%20practice/Portfolio/src/components/explorer/EngineeringExplorer.module.css):
- **4-Row CSS Grid**: Compact header (`A`), flexible `minmax(0, 1fr)` topology stage (`B`), single-sentence plain-English stage explanation (`C`), and compact playback controls + stage progress dots (`D`).
- **Simplified Controls**: `Previous`, `Play` / `Pause` / `Restart`, `Next`, `Replay Step`, and clickable stage progress segments, plus an unobtrusive `Topology | Timeline` switcher.
- **Contextual Component Popover**: Clicking any node opens an in-stage `role="dialog"` popover (`[data-node-popover="true"]`) positioned at the bottom-right corner without changing page height (`<= 2px` delta verified in Playwright), supporting `Escape` dismissal, `Synthetic Payload` toggle, and source references.
- **Viewport-Fit & Responsive Alternatives**: Desktop viewports `>= 1024px` and `>= 680px` tall constrain `.explorerRoot` to `height: min(86dvh, 720px)` with zero internal scrolling; shorter viewports and mobile (`< 768px`) relax fixed height and render a clean progressive step card with native page scrolling.

## 7. Removed Unused Code
- Removed multi-scenario tab bars, `Advanced` drawers, permanent bottom `inspectorGrid` / `ledgerBox` / `contextBudget` dashboard panels, and `N-01..N-07`, `T-01..T-07`, `W-01..W-06` scenario definitions from the runtime bundle.
- Removed `TokenLedgerSnapshot` and `ContextBudgetSnapshot` runtime structures from [types.ts](file:///d:/React%20practice/Portfolio/src/lib/flow-explorer/types.ts).

## 8. Verification & Measurements
All checks passed after the final edit:
- `pnpm format` & `pnpm format:check`: passed (`All matched files use Prettier code style!`)
- `pnpm typecheck`: passed (`tsc --noEmit`, 0 errors)
- `pnpm lint`: passed (0 errors, 18 pre-existing `@next/next/no-img-element` warnings)
- `pnpm test`: 13 test files, 41 tests passed ([flow-explorer.test.ts](file:///d:/React%20practice/Portfolio/tests/unit/flow-explorer.test.ts) verifies 1 flagship journey per project, 8 stages each, integrity, and 40-char commit SHAs)
- `pnpm build`: passed (15/15 static routes built with Next.js 16.5.0)
- `pnpm exec playwright test tests/e2e/engineering-explorer.spec.ts --workers=1`: 2/2 passed (22.3s):
  - Verified `[data-engineering-explorer="nuvora"]` bounding box height `<= viewport.height` at `1280×720`, `1366×768`, `1440×900`, and `1920×1080`.
  - Verified `Previous` / `Next` / `Play` / `Pause`, contextual popover (`<= 2px` height delta), `Topology` / `Timeline` sync, zero external network requests, mobile `390×844` zero horizontal overflow, Reduced Motion, and Axe WCAG 2.2 AA (`0` violations).

## 9. Remaining Limitations & Git Checkpoint
- **Limitations**: Creative review screenshots and recordings are supplied by the owner for final visual sign-off. All simulations use deterministic synthetic payloads and do not execute live backend requests.
- **Git Checkpoint**: Recoverable pre-redesign checkpoint committed at `95746a5` on branch `prt-b-4-engineering-explorer`.
