export type InquiryPurpose =
  | "Full-time opportunity"
  | "Freelance project"
  | "Professional collaboration"
  | "Other inquiry";

export const INQUIRY_PURPOSES: readonly InquiryPurpose[] = [
  "Full-time opportunity",
  "Freelance project",
  "Professional collaboration",
  "Other inquiry",
] as const;

export interface ExperienceContribution {
  area: string;
  detail: string;
}

export const THIRD_PARTY_PLATFORMS = [
  { id: "stripe", name: "Stripe" },
  { id: "shopify", name: "Shopify" },
  { id: "quickbooks", name: "QuickBooks" },
  { id: "plaid", name: "Plaid" },
] as const;

export const EXPERIENCE_DATA = {
  company: "Bluehole (OPC) Pvt Ltd",
  role: "Software Developer Intern",
  duration: "January – July 2026",
  location: "Ahmedabad",
  type: "On-site",
  product: "Truence",
  summary:
    "Contributed across product interface engineering, calculation pipelines, third-party integrations, and automated testing for the Truence platform.",
  contributions: [
    {
      area: "Dashboard Development",
      detail:
        "Developed and refined responsive product interfaces using React, Next.js, TypeScript and Tailwind CSS.",
    },
    {
      area: "Calculation Pipeline & PostgreSQL",
      detail:
        "Contributed to calculation workflows and database testing to support reliable data processing.",
    },
    {
      area: "Third-Party Integrations",
      detail:
        "Contributed to integration workflows involving Stripe, Shopify, QuickBooks and Plaid within the Truence platform.",
    },
    {
      area: "Testing & Collaboration",
      detail:
        "Worked with Playwright automation, feature testing and Git-based development workflows.",
    },
  ] satisfies readonly ExperienceContribution[],
} as const;

export interface CapabilityItem {
  id: string;
  name: string;
  stage: "demonstrated" | "learning";
  evidence: string;
  projects: string[];
  caseStudyHref?: string;
}

export interface CapabilityCategory {
  id: string;
  title: string;
  items: readonly CapabilityItem[];
}

export const CAPABILITY_CATEGORIES: readonly CapabilityCategory[] = [
  {
    id: "frontend",
    title: "Frontend",
    items: [
      {
        id: "html5",
        name: "HTML5",
        stage: "demonstrated",
        evidence:
          "Semantic document structure, accessible landmarks, and form semantics across all web applications.",
        projects: ["Nuvora", "Talkyy", "Wordloom", "Truence"],
      },
      {
        id: "css3",
        name: "CSS3",
        stage: "demonstrated",
        evidence:
          "Custom CSS architecture, responsive grids, design tokens, and motion-safe styling.",
        projects: ["Portfolio", "Nuvora", "Talkyy", "Wordloom"],
      },
      {
        id: "javascript",
        name: "JavaScript",
        stage: "demonstrated",
        evidence:
          "Client state, Web Workers, and asynchronous browser workflows.",
        projects: ["Nuvora", "Talkyy", "Wordloom"],
        caseStudyHref: "/work/talkyy",
      },
      {
        id: "typescript",
        name: "TypeScript",
        stage: "demonstrated",
        evidence:
          "Strict component contracts, typed state machines, and production UI engineering.",
        projects: ["Portfolio", "Truence"],
      },
      {
        id: "react",
        name: "React",
        stage: "demonstrated",
        evidence:
          "Responsive product interfaces, optimistic updates, and interactive engineering visualizations.",
        projects: ["Nuvora", "Talkyy", "Wordloom", "Truence"],
        caseStudyHref: "/work/nuvora",
      },
      {
        id: "nextjs",
        name: "Next.js",
        stage: "demonstrated",
        evidence:
          "App Router architecture, static generation, and route-scoped interactive modules.",
        projects: ["Portfolio", "Truence"],
      },
      {
        id: "tailwind",
        name: "Tailwind CSS",
        stage: "demonstrated",
        evidence:
          "Rapid responsive interface styling and component utility composition.",
        projects: ["Nuvora", "Talkyy", "Wordloom", "Truence"],
      },
      {
        id: "redux",
        name: "Redux Toolkit",
        stage: "demonstrated",
        evidence:
          "Structured client state slices and predictable UI state synchronization.",
        projects: ["Nuvora"],
        caseStudyHref: "/work/nuvora",
      },
      {
        id: "rtk-query",
        name: "RTK Query",
        stage: "demonstrated",
        evidence:
          "Optimistic chat turn dispatch, Idempotency-Key headers, and cache invalidation.",
        projects: ["Nuvora"],
        caseStudyHref: "/work/nuvora",
      },
    ],
  },
  {
    id: "backend",
    title: "Backend",
    items: [
      {
        id: "python",
        name: "Python",
        stage: "demonstrated",
        evidence:
          "Backend API orchestration, token budget calculation, and recovery services.",
        projects: ["Nuvora"],
        caseStudyHref: "/work/nuvora",
      },
      {
        id: "fastapi",
        name: "FastAPI",
        stage: "demonstrated",
        evidence:
          "Session validation, conversation locking, Redis quota coordination, and Groq dispatch.",
        projects: ["Nuvora"],
        caseStudyHref: "/work/nuvora",
      },
      {
        id: "nodejs",
        name: "Node.js",
        stage: "demonstrated",
        evidence:
          "Server runtime for REST APIs, Socket.IO signaling, and AES-256-GCM TOTP utilities.",
        projects: ["Talkyy", "Wordloom"],
        caseStudyHref: "/work/talkyy",
      },
      {
        id: "express",
        name: "Express.js",
        stage: "demonstrated",
        evidence:
          "RESTful routing, JWT Auth middleware, Multer uploads, and ownership checks.",
        projects: ["Talkyy", "Wordloom"],
        caseStudyHref: "/work/wordloom",
      },
      {
        id: "rest-apis",
        name: "REST APIs",
        stage: "demonstrated",
        evidence:
          "Resource-oriented endpoints with structured status codes and validation.",
        projects: ["Nuvora", "Talkyy", "Wordloom", "Truence"],
      },
      {
        id: "jwt",
        name: "JWT",
        stage: "demonstrated",
        evidence:
          "Cookie and Bearer token verification, plus tokenVersion session revocation.",
        projects: ["Nuvora", "Talkyy", "Wordloom"],
        caseStudyHref: "/work/talkyy",
      },
    ],
  },
  {
    id: "databases",
    title: "Databases",
    items: [
      {
        id: "mongodb",
        name: "MongoDB",
        stage: "demonstrated",
        evidence:
          "Primary persistence for conversation turns, encrypted messages, rooms, and articles.",
        projects: ["Nuvora", "Talkyy", "Wordloom"],
        caseStudyHref: "/work/wordloom",
      },
      {
        id: "postgresql",
        name: "PostgreSQL",
        stage: "demonstrated",
        evidence:
          "Relational calculation pipelines and database integrity testing on Truence.",
        projects: ["Truence"],
      },
      {
        id: "redis",
        name: "Redis",
        stage: "demonstrated",
        evidence:
          "Atomic Lua quota reservations (50k daily / 500k monthly) and 60s SET NX PX locks.",
        projects: ["Nuvora"],
        caseStudyHref: "/work/nuvora",
      },
      {
        id: "mysql",
        name: "MySQL",
        stage: "demonstrated",
        evidence:
          "Relational schema design, SQL querying, and normalization fundamentals.",
        projects: ["Academic & Backend Foundations"],
      },
    ],
  },
  {
    id: "infrastructure",
    title: "Infrastructure & Development",
    items: [
      {
        id: "docker",
        name: "Docker",
        stage: "learning",
        evidence:
          "Containerizing full-stack services and local development environments.",
        projects: ["Learning & Foundations"],
      },
      {
        id: "git",
        name: "Git",
        stage: "demonstrated",
        evidence:
          "Branching workflows, atomic checkpoints, and collaborative code reviews.",
        projects: ["Nuvora", "Talkyy", "Wordloom", "Truence"],
      },
      {
        id: "github",
        name: "GitHub",
        stage: "demonstrated",
        evidence:
          "Repository hosting, pull request workflows, and issue tracking.",
        projects: ["Nuvora", "Talkyy", "Wordloom", "Truence"],
      },
      {
        id: "cicd",
        name: "CI/CD",
        stage: "learning",
        evidence:
          "Automated build, lint, and test pipelines currently being deepened.",
        projects: ["Learning & Foundations"],
      },
    ],
  },
  {
    id: "realtime",
    title: "Realtime & Media",
    items: [
      {
        id: "socketio",
        name: "Socket.IO",
        stage: "demonstrated",
        evidence:
          "Room-based message fan-out, typing indicators, polls, reactions, and read receipts.",
        projects: ["Talkyy"],
        caseStudyHref: "/work/talkyy",
      },
      {
        id: "webrtc",
        name: "WebRTC",
        stage: "demonstrated",
        evidence:
          "Peer-to-peer audio/video signaling over Socket.IO with Google public STUN.",
        projects: ["Talkyy"],
        caseStudyHref: "/work/talkyy",
      },
      {
        id: "cloudinary",
        name: "Cloudinary",
        stage: "demonstrated",
        evidence:
          "Cover image and attachment uploads with deterministic temporary file cleanup.",
        projects: ["Talkyy", "Wordloom"],
        caseStudyHref: "/work/wordloom",
      },
    ],
  },
  {
    id: "testing",
    title: "Testing & API Tools",
    items: [
      {
        id: "playwright",
        name: "Playwright",
        stage: "demonstrated",
        evidence:
          "End-to-end browser automation, accessibility audits, and regression suites.",
        projects: ["Truence", "Portfolio"],
      },
      {
        id: "pytest",
        name: "Pytest",
        stage: "demonstrated",
        evidence:
          "Backend unit and API behavior verification for Python services.",
        projects: ["Nuvora"],
        caseStudyHref: "/work/nuvora",
      },
      {
        id: "vitest",
        name: "Vitest",
        stage: "demonstrated",
        evidence:
          "Fast unit testing for TypeScript logic, geometry specs, and state invariants.",
        projects: ["Portfolio"],
      },
      {
        id: "postman",
        name: "Postman",
        stage: "demonstrated",
        evidence:
          "REST endpoint inspection, auth header verification, and payload testing.",
        projects: ["Nuvora", "Talkyy", "Wordloom"],
      },
    ],
  },
  {
    id: "ai",
    title: "AI Integration",
    items: [
      {
        id: "groq",
        name: "Groq API",
        stage: "demonstrated",
        evidence:
          "Synchronous non-streaming completion dispatch with timeout and error mapping.",
        projects: ["Nuvora"],
        caseStudyHref: "/work/nuvora",
      },
      {
        id: "llm-integration",
        name: "LLM Integration",
        stage: "demonstrated",
        evidence:
          "8,000-token context window packing, rolling summaries, and token quota accounting.",
        projects: ["Nuvora"],
        caseStudyHref: "/work/nuvora",
      },
    ],
  },
] as const;

export interface ServiceOffering {
  id: string;
  number: string;
  title: string;
  summary: string;
  deliverables: readonly string[];
  evidenceProjects: readonly string[];
  defaultPurpose: InquiryPurpose;
}

export const SERVICE_OFFERINGS: readonly ServiceOffering[] = [
  {
    id: "frontend-dev",
    number: "01",
    title: "Frontend Development",
    summary:
      "Responsive, accessible React and Next.js interfaces engineered with clean state management, TypeScript discipline, and intentional motion.",
    deliverables: [
      "React & Next.js web applications",
      "TypeScript component architecture",
      "Responsive CSS & WCAG-conscious UI",
    ],
    evidenceProjects: ["Nuvora", "Talkyy", "Wordloom", "Truence"],
    defaultPurpose: "Freelance project",
  },
  {
    id: "backend-dev",
    number: "02",
    title: "Backend Development",
    summary:
      "Structured REST APIs, authentication boundaries, and reliable database workflows built with FastAPI, Node.js, Express, MongoDB, PostgreSQL, and Redis.",
    deliverables: [
      "FastAPI & Express REST services",
      "JWT authentication & ownership guards",
      "MongoDB, PostgreSQL & Redis data modeling",
    ],
    evidenceProjects: ["Nuvora", "Talkyy", "Wordloom"],
    defaultPurpose: "Freelance project",
  },
  {
    id: "api-integration",
    number: "03",
    title: "API Integration",
    summary:
      "Connecting third-party platforms, AI providers, real-time sockets, and cloud media pipelines cleanly into cohesive product workflows.",
    deliverables: [
      "LLM & external API orchestration",
      "Socket.IO real-time & Cloudinary media",
      "Stripe, Shopify, QuickBooks & Plaid workflows",
    ],
    evidenceProjects: ["Truence", "Nuvora", "Talkyy"],
    defaultPurpose: "Professional collaboration",
  },
] as const;

export const ABOUT_DATA = {
  heading: "The Engineer Behind the Interface",
  paragraphs: [
    "I'm Hardik Rana, a Full-Stack Developer based in Surat, India, and a Computer Engineering graduate from Vishwakarma Government Engineering College, Ahmedabad.",
    "I enjoy turning ideas into complete software products, combining thoughtful interfaces with reliable backend systems. My internship at Bluehole, where I contributed to the Truence platform, gave me practical experience in product development, third-party integrations and software testing.",
    "Through my personal projects, I've explored AI-powered applications, real-time communication and full-stack product architecture. I'm driven by curiosity, continuous learning and the challenge of building software that is not only functional but also intuitive, maintainable and meaningful.",
    "I'm currently open to full-time opportunities and freelance collaborations where I can contribute, grow and build impactful digital experiences.",
  ] as const,
} as const;

export interface EducationRecord {
  year: string;
  degree: string;
  institution: string;
  location: string;
  score: string;
  status?: string;
}

export const EDUCATION_RECORDS: readonly EducationRecord[] = [
  {
    year: "2020",
    degree: "Secondary Education",
    institution: "Jeevan Bharati Madhyamik Vidyalaya",
    location: "Surat",
    score: "79.16%",
  },
  {
    year: "2022",
    degree: "Higher Secondary Education, PCM",
    institution: "Ashadeep Uchattar Madhyamik Shala",
    location: "Surat",
    score: "85%",
  },
  {
    year: "2026",
    degree: "B.E. Computer Engineering",
    institution: "Vishwakarma Government Engineering College",
    location: "Ahmedabad",
    score: "CGPA: 8.02/10",
    status: "Completed",
  },
] as const;

export const CONTACT_INFO = {
  email: "hardik25rana@gmail.com",
  github: "https://github.com/hardikrana2515/",
  linkedin: "https://www.linkedin.com/in/hardik-rana-9b470326b/",
  resumeHref: "/resume.pdf",
  resumeDownload: "Hardik_Rana_Resume.pdf",
} as const;
