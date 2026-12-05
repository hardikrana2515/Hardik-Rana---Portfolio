"use client";

import styles from "./HomepageSections.module.css";

interface TechLogoMarkProps {
  id: string;
  size?: number;
}

const LOCAL_SVG_IDS = new Set([
  "html5",
  "css3",
  "javascript",
  "typescript",
  "react",
  "nextjs",
  "tailwind",
  "redux",
  "rtk-query",
  "python",
  "fastapi",
  "nodejs",
  "express",
  "mongodb",
  "postgresql",
  "redis",
  "mysql",
  "docker",
  "git",
  "github",
  "socketio",
  "webrtc",
  "cloudinary",
  "playwright",
  "pytest",
  "vitest",
  "postman",
  "jwt",
  "groq",
  "stripe",
  "shopify",
  "quickbooks",
]);

const DARK_INK_SVGS = new Set([
  "express",
  "github",
  "socketio",
  "webrtc",
  "cloudinary",
  "jwt",
  "groq",
  "stripe",
  "shopify",
  "quickbooks",
]);

/**
 * Renders authentic local SVG brand logos from public/media/tech/
 * and simple original semantic symbols for conceptual capabilities.
 */
export function TechLogoMark({ id, size = 38 }: TechLogoMarkProps) {
  if (LOCAL_SVG_IDS.has(id)) {
    const needsInvert = DARK_INK_SVGS.has(id);
    const isNextJs = id === "nextjs";
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`/media/tech/${id}.svg`}
        alt=""
        width={size}
        height={size}
        loading="lazy"
        className={
          isNextJs
            ? styles.techLogoNextJs
            : needsInvert
              ? styles.techLogoInvert
              : styles.techLogoImg
        }
      />
    );
  }

  const common = {
    width: size,
    height: size,
    viewBox: "0 0 32 32",
    "aria-hidden": true as const,
  };

  if (id === "rest-apis") {
    return (
      <svg {...common}>
        <circle cx="8" cy="16" r="3" fill="#D4AD68" />
        <circle cx="24" cy="10" r="3" fill="#D4AD68" />
        <circle cx="24" cy="22" r="3" fill="#D4AD68" />
        <path
          d="M11 14.8l10-3.8M11 17.2l10 3.8"
          stroke="#D4AD68"
          strokeWidth="1.6"
        />
      </svg>
    );
  }

  if (id === "cicd") {
    return (
      <svg {...common}>
        <path
          d="M23 11a9 9 0 102 8"
          fill="none"
          stroke="#75B99A"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <polygon points="24,6 25,12 19,11" fill="#75B99A" />
      </svg>
    );
  }

  if (id === "plaid") {
    return (
      <svg {...common}>
        <path
          d="M8 12l8-6 8 6-8 6-8-6zm0 8l8-6 8 6-8 6-8-6z"
          fill="none"
          stroke="#E6E0D4"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // llm-integration
  return (
    <svg {...common}>
      <circle cx="16" cy="8" r="3" fill="#8D80B5" />
      <circle cx="8" cy="22" r="3" fill="#8D80B5" />
      <circle cx="24" cy="22" r="3" fill="#8D80B5" />
      <path
        d="M16 11l-6.5 8.5M16 11l6.5 8.5M11 22h10"
        stroke="#8D80B5"
        strokeWidth="1.6"
      />
    </svg>
  );
}
