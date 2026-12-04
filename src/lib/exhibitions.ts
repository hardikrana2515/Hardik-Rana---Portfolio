export type ExhibitionId = "nuvora" | "talkyy" | "wordloom";

export interface ExhibitionProjectData {
  id: ExhibitionId;
  chapter: string;
  title: string;
  subtitle: string;
  summary: string;
  stack: string[];
  githubUrl: string;
  liveUrl: string;
  evidenceNote: string;
}

export const EXHIBITION_PROJECTS: Record<ExhibitionId, ExhibitionProjectData> =
  {
    nuvora: {
      id: "nuvora",
      chapter: "01",
      title: "Nuvora",
      subtitle: "Intelligence Unfold — AI Knowledge Workspace",
      summary:
        "Full-stack AI workspace built with React, Redux Toolkit (RTK Query), FastAPI, MongoDB, Redis, and Groq. Designed around explicit request state transitions, Redis conversation locking, and token-budgeted context management.",
      stack: [
        "React",
        "Redux / RTK Query",
        "FastAPI",
        "MongoDB",
        "Redis",
        "Groq LLM",
      ],
      githubUrl: "https://github.com/hardikrana2515/LLM-Chatbot",
      liveUrl: "https://llm-chatbot-beryl.vercel.app/",
      evidenceNote:
        "Source-verified architecture (commit 38487c0e): RequestState lifecycle, 8000-token context / 5000-token summarization trigger, 50k daily / 500k monthly quota ledger.",
    },
    talkyy: {
      id: "talkyy",
      chapter: "02",
      title: "Talkyy",
      subtitle: "Connection Resolution — Real-Time Video & Messaging",
      summary:
        "MERN real-time communication platform powered by Socket.IO, WebRTC, and Cloudinary. Coordinates room signaling, typing and read receipts, polls, message reactions, TOTP two-factor authentication, and client-side AES-256 + HMAC-SHA256 message encryption.",
      stack: [
        "MongoDB",
        "Express",
        "React",
        "Node.js",
        "Socket.IO",
        "WebRTC",
        "Cloudinary",
      ],
      githubUrl: "https://github.com/hardikrana2515/Live-Chat-app",
      liveUrl: "https://live-chat-app-alpha.vercel.app/",
      evidenceNote:
        "Source-verified signaling & crypto (commit b01d17b3): Socket.IO room/call tracking, ECDH group keys, AES-256 random 16-byte IV + HMAC-SHA256, TOTP 2FA.",
    },
    wordloom: {
      id: "wordloom",
      chapter: "03",
      title: "Wordloom",
      subtitle: "Editorial Resolution — Publishing Platform",
      summary:
        "Editorial publishing and notes platform built on the MERN stack with JWT authentication and Cloudinary media pipelines. Balances structured publication presentation with clean CRUD workflows and client-side paginated discovery.",
      stack: ["MongoDB", "Express", "React", "Node.js", "JWT", "Cloudinary"],
      githubUrl: "https://github.com/hardikrana2515/Noticia",
      liveUrl: "https://noticia-livid.vercel.app/landing",
      evidenceNote:
        "Source-verified publishing flow (commit 5af4e85c): JWT auth boundaries, notes.routes.js CRUD with manual validation, client-side PAGE_SIZE=9 discovery, Cloudinary temp cleanup.",
    },
  };

export interface ChapterItem {
  id: string;
  index: string;
  label: string;
}

export const PORTFOLIO_CHAPTERS: ChapterItem[] = [
  { id: "top", index: "00", label: "Hero" },
  { id: "nuvora", index: "01", label: "Nuvora" },
  { id: "talkyy", index: "02", label: "Talkyy" },
  { id: "wordloom", index: "03", label: "Wordloom" },
];
