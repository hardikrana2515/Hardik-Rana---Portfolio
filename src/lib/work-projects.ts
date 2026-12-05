import type { ExhibitionId } from "@/lib/exhibitions";

export interface WorkArchitectureNode {
  layer: string;
  technology: string;
  responsibility: string;
}

export interface WorkTechnicalDecision {
  title: string;
  rationale: string;
}

export interface WorkChallengeSolution {
  challenge: string;
  solution: string;
}

export interface WorkProjectSpec {
  id: ExhibitionId;
  number: string;
  title: string;
  subtitle: string;
  role: string;
  category: string;
  conciseSummary: string;
  purpose: string;
  laptopAssetId: string;
  mobileAssetId: string;
  brandIconSrc: string;
  brandLogoSrc: string;
  liveUrl: string;
  githubUrl: string;
  accentNote: string;
  coreFeatures: string[];
  stack: string[];
  architectureSummary: string;
  architectureNodes: WorkArchitectureNode[];
  architectureFlowBoundaryNote: string;
  technicalDecisions: WorkTechnicalDecision[];
  challengesAndSolutions: WorkChallengeSolution[];
  verifiedOutcomes: string[];
  prevProjectId?: ExhibitionId;
  nextProjectId?: ExhibitionId;
}

export const WORK_PROJECTS_ORDER: ExhibitionId[] = [
  "nuvora",
  "talkyy",
  "wordloom",
];

export const WORK_PROJECTS: Record<ExhibitionId, WorkProjectSpec> = {
  nuvora: {
    id: "nuvora",
    number: "01",
    title: "Nuvora",
    subtitle: "Intelligence Unfold — AI Knowledge Workspace",
    role: "Full-Stack Architecture & UI Engineering",
    category: "AI Workspace · FastAPI & React",
    conciseSummary:
      "Full-stack AI workspace engineered around explicit request state transitions, Redis conversation locking, and token-budgeted context management.",
    purpose:
      "Nuvora was built to replace fragile, fire-and-forget AI chat wrappers with deterministic request accounting, strict single-turn concurrency locks, and transparent token quota visibility across desktop and mobile viewports.",
    laptopAssetId: "nuvora-chat-desktop",
    mobileAssetId: "nuvora-chat-mobile",
    brandIconSrc: "/media/projects/nuvora/optimized/nuvora-icon-512.webp",
    brandLogoSrc: "/media/projects/nuvora/nuvora-logo-light.svg",
    liveUrl: "https://llm-chatbot-beryl.vercel.app/",
    githubUrl: "https://github.com/hardikrana2515/LLM-Chatbot",
    accentNote: "Computational precision · Deterministic token accounting",
    coreFeatures: [
      "Explicit RequestState lifecycle (INITIATED → QUOTA_RESERVED → TURN_PERSISTED → PROVIDER_IN_FLIGHT → PROVIDER_SUCCEEDED → COMPLETED).",
      "Redis NX PX per-conversation lock with 90s recovery lease and 409 lock conflict protection.",
      "50,000 daily and 500,000 monthly token quota ledger with pre-flight reservation and post-response reconciliation.",
      "8,000-token context window with a 5,000-token summarization trigger to preserve long-thread coherence.",
      "Responsive desktop and mobile chat workspace with clean structured markdown rendering and usage telemetry.",
    ],
    stack: [
      "React",
      "Redux Toolkit / RTK Query",
      "FastAPI",
      "MongoDB",
      "Redis",
      "Groq LLM",
    ],
    architectureSummary:
      "React and RTK Query dispatch validated prompt payloads to FastAPI, which coordinates Redis conversation locks and quota reservations before persisting turns in MongoDB and streaming responses from Groq LLM.",
    architectureNodes: [
      {
        layer: "Client State",
        technology: "React + Redux Toolkit (RTK Query)",
        responsibility:
          "Manages optimistic thread state, structured markdown rendering, and quota meter synchronization.",
      },
      {
        layer: "API & Orchestration",
        technology: "FastAPI",
        responsibility:
          "Validates session claims, hashes payloads, enforces quota reservation, and drives the RequestState machine.",
      },
      {
        layer: "Concurrency & Cache",
        technology: "Redis (NX PX)",
        responsibility:
          "Serializes active conversation turns with a 90-second recovery lease to prevent overlapping provider requests.",
      },
      {
        layer: "Persistence & Inference",
        technology: "MongoDB + Groq LLM",
        responsibility:
          "Stores conversation turns, context summaries, and reconciled token usage records.",
      },
    ],
    architectureFlowBoundaryNote:
      "Interactive step-by-step RequestState lifecycle and token-ledger simulation slot reserved for PRT-B.4.",
    technicalDecisions: [
      {
        title: "Pre-Flight Quota Reservation & Reconciliation",
        rationale:
          "Reserving an estimated token budget prior to provider dispatch prevents quota overruns, then reconciles actual consumption once Groq responds.",
      },
      {
        title: "5,000-Token Summarization Threshold",
        rationale:
          "Triggering background context condensation before hitting the 8,000-token ceiling keeps multi-turn reasoning accurate without abrupt truncation.",
      },
    ],
    challengesAndSolutions: [
      {
        challenge:
          "Rapid duplicate submissions or concurrent tab requests could corrupt turn ordering and double-charge token quotas.",
        solution:
          "Enforced Redis NX PX conversation locking with explicit 409 conflict responses and 90-second lease recovery.",
      },
      {
        challenge:
          "Earlier AI response renders leaked raw HTML markup in complex formatting blocks.",
        solution:
          "Hardened the response sanitizer and markdown renderer across both desktop and mobile viewports.",
      },
    ],
    verifiedOutcomes: [
      "Source-verified RequestState machine and Redis NX PX locking implemented in commit 38487c0e.",
      "Documented 50k daily / 500k monthly quota ledger and 8,000-token / 5,000-token context policy.",
      "Live workspace deployed and accessible for direct end-to-end verification.",
    ],
    nextProjectId: "talkyy",
  },

  talkyy: {
    id: "talkyy",
    number: "02",
    title: "Talkyy",
    subtitle: "Connection Resolution — Real-Time Video & Messaging",
    role: "Full-Stack Real-Time & Security Engineering",
    category: "Real-Time Communication · WebRTC & Socket.IO",
    conciseSummary:
      "MERN real-time communication platform powered by Socket.IO, WebRTC, and Cloudinary with TOTP 2FA and client-side AES-256 + HMAC-SHA256 encryption.",
    purpose:
      "Talkyy explores resilient multi-client messaging, group room collaboration, and WebRTC voice/video signaling paired with practical client-side cryptographic integrity and two-factor account protection.",
    laptopAssetId: "talkyy-group-conversation",
    mobileAssetId: "talkyy-mobile-conversation",
    brandIconSrc: "/media/projects/talkyy/talkyy-symbol-transparent.webp",
    brandLogoSrc: "/media/projects/talkyy/talkyy-horizontal-clean.webp",
    liveUrl: "https://live-chat-app-alpha.vercel.app/",
    githubUrl: "https://github.com/hardikrana2515/Live-Chat-app",
    accentNote: "Connected presence · Encrypted room signaling",
    coreFeatures: [
      "Synchronized direct and group messaging over Socket.IO rooms with typing indicators and per-participant read receipts.",
      "Client-side AES-256 encryption with random 16-byte IV and HMAC-SHA256 integrity verification (ECDH group keys / worker-offloaded crypto).",
      "WebRTC group video and voice calling interfaces with explicit room signaling and relay fallback support.",
      "Interactive room polls, inline voice notes, message reactions, edits/deletes, and Cloudinary media/file sharing.",
      "TOTP two-factor authentication and account security management.",
    ],
    stack: [
      "MongoDB",
      "Express",
      "React",
      "Node.js",
      "Socket.IO",
      "WebRTC",
      "Cloudinary",
    ],
    architectureSummary:
      "React clients encrypt message payloads locally before emitting Socket.IO room events through Express/Node.js, while WebRTC negotiates peer/relay media tracks and Cloudinary handles attachment pipelines.",
    architectureNodes: [
      {
        layer: "Client & Crypto",
        technology: "React + Web Crypto / Worker",
        responsibility:
          "Performs client-side AES-256 + HMAC-SHA256 payload encryption and renders live room state.",
      },
      {
        layer: "Signaling Server",
        technology: "Node.js + Express + Socket.IO",
        responsibility:
          "Coordinates room membership, typing presence, read checkpoints, polls, and WebRTC ICE/SDP offers.",
      },
      {
        layer: "Media & Calls",
        technology: "WebRTC + Cloudinary",
        responsibility:
          "Handles peer/relay audio-video call rooms and image/file/voice-note attachment storage.",
      },
      {
        layer: "Persistence & Auth",
        technology: "MongoDB + TOTP 2FA",
        responsibility:
          "Stores encrypted message envelopes, room metadata, and two-factor security credentials.",
      },
    ],
    architectureFlowBoundaryNote:
      "Interactive Socket.IO & WebRTC signal trace explorer slot reserved for PRT-B.4.",
    technicalDecisions: [
      {
        title: "AES-256 with Random 16-Byte IV + HMAC-SHA256",
        rationale:
          "Combining CBC encryption with explicit HMAC-SHA256 integrity tags ensures tamper detection while offloading heavy key operations to workers.",
      },
      {
        title: "Transient Typing Signals vs. Persisted Checkpoints",
        rationale:
          "Keeping typing indicators purely ephemeral in Socket.IO avoids unnecessary database writes while persisting read receipts and polls.",
      },
    ],
    challengesAndSolutions: [
      {
        challenge:
          "Multi-client state divergence when users switch between direct threads, group rooms, and active calls.",
        solution:
          "Structured Socket.IO room lifecycle handlers (setup → join → room events) with explicit call-state tracking.",
      },
      {
        challenge:
          "Direct peer traversal failures across restrictive NAT environments during group calls.",
        solution:
          "Built WebRTC signaling negotiation with relay fallback awareness and clear camera-off / voice-only room states.",
      },
    ],
    verifiedOutcomes: [
      "Source-verified signaling, ECDH group keys, AES-256 + HMAC-SHA256, and TOTP 2FA in commit b01d17b3.",
      "Verified dual-client real-time message synchronization, group polls, voice messages, and camera-off/voice calling UI.",
    ],
    prevProjectId: "nuvora",
    nextProjectId: "wordloom",
  },

  wordloom: {
    id: "wordloom",
    number: "03",
    title: "Wordloom",
    subtitle: "Editorial Resolution — Publishing Platform",
    role: "Full-Stack Product & Editorial Engineering",
    category: "Publishing Platform · MERN & Cloudinary",
    conciseSummary:
      "Editorial publishing and notes platform built on the MERN stack with JWT authorization boundaries, validated CRUD, and Cloudinary media pipelines.",
    purpose:
      "Wordloom prioritizes calm, publication-grade reading typography alongside clean author CRUD workflows and reliable Cloudinary asset cleanup.",
    laptopAssetId: "wordloom-desktop-landing-page",
    mobileAssetId: "wordloom-mobile-landing-page",
    brandIconSrc: "/media/projects/wordloom/wordloom-icon.webp",
    brandLogoSrc: "/media/projects/wordloom/wordloom-logo.webp",
    liveUrl: "https://noticia-livid.vercel.app/landing",
    githubUrl: "https://github.com/hardikrana2515/Noticia",
    accentNote: "Editorial rhythm · Clean publication boundaries",
    coreFeatures: [
      "Dedicated broadsheet landing, community discovery feed, and distraction-free article reader across desktop and mobile.",
      "Client-side paginated discovery catalog (PAGE_SIZE = 9) in Notes.jsx for fast, responsive browsing.",
      "Explicitly validated CRUD routes (notes.routes.js & notes.controller.js) for publishing and managing stories.",
      "Cloudinary cover media upload pipeline with temporary file cleanup on completion or error.",
      "JWT authentication separating author editing/deletion rights from public reading views.",
    ],
    stack: ["MongoDB", "Express", "React", "Node.js", "JWT", "Cloudinary"],
    architectureSummary:
      "React renders the editorial landing, paginated discovery, and reader views, communicating over JWT-authenticated Express routes to MongoDB and Cloudinary media storage.",
    architectureNodes: [
      {
        layer: "Editorial Frontend",
        technology: "React (Notes.jsx)",
        responsibility:
          "Delivers landing, paginated discovery (PAGE_SIZE = 9), reader view, and article composer.",
      },
      {
        layer: "Auth & CRUD API",
        technology: "Express + JWT",
        responsibility:
          "Enforces route-level JWT authorization and manual input validation in notes.routes.js.",
      },
      {
        layer: "Media Pipeline",
        technology: "Cloudinary",
        responsibility:
          "Uploads article cover media and cleans up temporary server files deterministically.",
      },
      {
        layer: "Storage",
        technology: "MongoDB",
        responsibility:
          "Persists published notes, author ownership references, and media URLs.",
      },
    ],
    architectureFlowBoundaryNote:
      "Interactive Author → Authorize → Process → Persist → Present progression slot reserved for PRT-B.4.",
    technicalDecisions: [
      {
        title: "Manual Route Validation & Explicit JWT Boundaries",
        rationale:
          "Explicit validation in notes.controller.js keeps CRUD contracts predictable and separates public reading from author mutations.",
      },
      {
        title: "Client-Side PAGE_SIZE = 9 Discovery",
        rationale:
          "Matches the verified Notes.jsx pagination implementation for responsive grid pacing without premature backend cursor complexity.",
      },
    ],
    challengesAndSolutions: [
      {
        challenge:
          "Orphaned temporary upload files accumulating on the server during failed or aborted cover uploads.",
        solution:
          "Added deterministic temporary file cleanup around Cloudinary upload completion.",
      },
    ],
    verifiedOutcomes: [
      "Source-verified JWT auth boundaries, notes.routes.js CRUD, PAGE_SIZE = 9 discovery, and Cloudinary cleanup in commit 5af4e85c.",
      "Verified desktop and mobile editorial views across landing, discovery, article reader, editor, and account management.",
    ],
    prevProjectId: "talkyy",
  },
};
