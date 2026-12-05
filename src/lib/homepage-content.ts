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

export const EXPERIENCE_DATA = {
  company: "Bluehole (OPC) Pvt Ltd",
  role: "Software Developer Intern",
  duration: "January 2026 – July 2026",
  location: "Ahmedabad",
  type: "On-site",
  product: "Truence",
  summary:
    "Contributed across product interface engineering, calculation pipelines, platform integrations, and automated testing for the Truence platform.",
  contributions: [
    {
      area: "Dashboard Development",
      detail:
        "Built and refined responsive product interfaces using React, Next.js, TypeScript, and Tailwind CSS.",
    },
    {
      area: "Calculation Pipeline & PostgreSQL",
      detail:
        "Supported calculation workflows and verified data integrity through PostgreSQL database testing.",
    },
    {
      area: "Shopify Integration",
      detail:
        "Implemented and tested merchant data integration flows connecting Shopify with Truence.",
    },
    {
      area: "Playwright & Git Collaboration",
      detail:
        "Authored end-to-end Playwright automation suites and collaborated through structured Git pull requests.",
    },
  ] satisfies readonly ExperienceContribution[],
} as const;

export interface CapabilityItem {
  name: string;
  stage: "demonstrated" | "learning";
  evidence: string;
  projects: string[];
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
        name: "React & Next.js",
        stage: "demonstrated",
        evidence:
          "Built responsive product interfaces, App Router case studies, and interactive flows.",
        projects: ["Nuvora", "Talkyy", "Wordloom", "Truence"],
      },
      {
        name: "TypeScript & JavaScript",
        stage: "demonstrated",
        evidence:
          "Typed state machines, simulation engines, and strict component contracts.",
        projects: ["Portfolio", "Truence"],
      },
      {
        name: "Redux Toolkit & RTK Query",
        stage: "demonstrated",
        evidence:
          "Optimistic chat turn dispatch and cache invalidation in Nuvora.",
        projects: ["Nuvora"],
      },
      {
        name: "HTML, CSS & Tailwind",
        stage: "demonstrated",
        evidence:
          "Custom CSS architecture, design tokens, and responsive UI layouts.",
        projects: ["Nuvora", "Talkyy", "Wordloom", "Truence"],
      },
    ],
  },
  {
    id: "backend",
    title: "Backend",
    items: [
      {
        name: "Python & FastAPI",
        stage: "demonstrated",
        evidence:
          "Orchestrated session auth, Redis locking, token quotas, and Groq LLM calls.",
        projects: ["Nuvora"],
      },
      {
        name: "Node.js & Express",
        stage: "demonstrated",
        evidence:
          "REST APIs, JWT auth middleware, Multer uploads, and Socket.IO servers.",
        projects: ["Talkyy", "Wordloom"],
      },
      {
        name: "REST & JWT Auth",
        stage: "demonstrated",
        evidence:
          "Cookie/Bearer JWT verification, ownership guards, and tokenVersion checks.",
        projects: ["Nuvora", "Talkyy", "Wordloom"],
      },
    ],
  },
  {
    id: "databases",
    title: "Databases",
    items: [
      {
        name: "MongoDB",
        stage: "demonstrated",
        evidence:
          "Primary persistence for turns, summaries, encrypted messages, rooms, and articles.",
        projects: ["Nuvora", "Talkyy", "Wordloom"],
      },
      {
        name: "Redis",
        stage: "demonstrated",
        evidence:
          "Atomic Lua quota reservations (50k/500k) and 60s SET NX PX conversation locks.",
        projects: ["Nuvora"],
      },
      {
        name: "PostgreSQL & MySQL",
        stage: "demonstrated",
        evidence:
          "Relational schema querying and database testing during internship workflows.",
        projects: ["Truence"],
      },
    ],
  },
  {
    id: "infrastructure",
    title: "Infrastructure & Realtime",
    items: [
      {
        name: "Socket.IO",
        stage: "demonstrated",
        evidence:
          "Room fan-out, typing indicators, polls, reactions, and read receipts.",
        projects: ["Talkyy"],
      },
      {
        name: "WebRTC (STUN)",
        stage: "demonstrated",
        evidence:
          "Direct peer audio/video signaling over Socket.IO with Google public STUN.",
        projects: ["Talkyy"],
      },
      {
        name: "Cloudinary",
        stage: "demonstrated",
        evidence:
          "Cover image and chat attachment uploads with deterministic temp-file cleanup.",
        projects: ["Talkyy", "Wordloom"],
      },
      {
        name: "Docker & CI/CD",
        stage: "learning",
        evidence:
          "Containerization and automated delivery workflows currently being deepened.",
        projects: ["Foundations"],
      },
    ],
  },
  {
    id: "testing",
    title: "Testing & Dev Tools",
    items: [
      {
        name: "Playwright",
        stage: "demonstrated",
        evidence:
          "End-to-end browser automation, accessibility audits, and regression suites.",
        projects: ["Truence", "Portfolio"],
      },
      {
        name: "Pytest & Vitest",
        stage: "demonstrated",
        evidence:
          "Unit and integration verification for backend services and frontend logic.",
        projects: ["Nuvora", "Portfolio"],
      },
      {
        name: "Git, GitHub & Postman",
        stage: "demonstrated",
        evidence:
          "Branch-based collaboration, PR reviews, and API contract verification.",
        projects: ["Nuvora", "Talkyy", "Wordloom", "Truence"],
      },
    ],
  },
  {
    id: "ai",
    title: "AI Integration",
    items: [
      {
        name: "Groq LLM & Context Budgets",
        stage: "demonstrated",
        evidence:
          "Non-streaming completion dispatch with 8,000-token budgets and rolling summaries.",
        projects: ["Nuvora"],
      },
      {
        name: "CS Foundations",
        stage: "learning",
        evidence: "DSA, OOP, DBMS, Operating Systems, and Computer Networks.",
        projects: ["B.E. Computer Engineering"],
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
      "E-commerce & webhook integrations",
    ],
    defaultPurpose: "Professional collaboration",
  },
] as const;

export const ABOUT_DATA = {
  heading: "The Engineer Behind the Interface",
  bio: "I'm Hardik Rana, a Full-Stack Developer from Surat, India, completing my B.E. in Computer Engineering. I enjoy building complete software products where visual craft and backend architecture reinforce each other—from responsive React and Next.js interfaces to FastAPI, Express, Redis, and database systems. Through my internship on Truence and personal projects like Nuvora, Talkyy, and Wordloom, I focus on writing clear, verifiable code and thoughtful user experiences.",
  availability: "Open to full-time roles and select freelance collaborations.",
  principles: [
    "Understand before building",
    "Build with intention",
    "Improve through evidence",
  ] as const,
} as const;

export interface EducationRecord {
  year: string;
  degree: string;
  institution: string;
  location: string;
  score: string;
}

export const EDUCATION_RECORDS: readonly EducationRecord[] = [
  {
    year: "2026",
    degree: "B.E. Computer Engineering",
    institution: "Vishwakarma Government Engineering College (VGEC)",
    location: "Ahmedabad",
    score: "CGPA 8.02 / 10",
  },
  {
    year: "2022",
    degree: "Higher Secondary Education (PCM)",
    institution: "Ashadeep Uchattar Madhyamik Shala",
    location: "Surat",
    score: "85%",
  },
  {
    year: "2020",
    degree: "Secondary Education",
    institution: "Jeevan Bharati Madhyamik Vidyalaya",
    location: "Surat",
    score: "79.16%",
  },
] as const;

export const ACHIEVEMENT_RECORD = {
  year: "2025",
  title: "Smart India Hackathon 2025",
  detail: "State-level selection",
} as const;

export const CONTACT_INFO = {
  email: "hardik25rana@gmail.com",
  github: "https://github.com/hardikrana2515/",
  linkedin: "https://www.linkedin.com/in/hardik-rana-9b470326b/",
  resumeHref: "/resume.pdf",
  resumeDownload: "Hardik_Rana_Resume.pdf",
} as const;
