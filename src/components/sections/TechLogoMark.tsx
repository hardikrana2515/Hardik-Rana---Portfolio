"use client";

interface TechLogoMarkProps {
  id: string;
  size?: number;
}

/**
 * Lightweight inline SVG brand & symbolic marks for Engineering Atlas 2.0
 * and Bluehole Third-Party Integrations. Zero external icon library dependencies.
 */
export function TechLogoMark({ id, size = 28 }: TechLogoMarkProps) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 32 32",
    "aria-hidden": true as const,
  };

  switch (id) {
    case "html5":
      return (
        <svg {...common}>
          <path d="M5 4h22l-2 21-9 3-9-3L5 4z" fill="#E34F26" />
          <path
            d="M11 10h10l-.4 3H14l.3 3h6l-.7 6.5L16 23.8l-3.6-1.3-.2-2.5h2.5l.1 1 1.2.4 1.3-.4.2-2.2H11.8L11 10z"
            fill="#FFF"
          />
        </svg>
      );
    case "css3":
      return (
        <svg {...common}>
          <path d="M5 4h22l-2 21-9 3-9-3L5 4z" fill="#1572B6" />
          <path
            d="M10.5 10h11l-.4 3h-5.8l5.4 2.2-.6 6.8-4.1 1.4-4.1-1.4-.3-3h2.6l.1 1.3 1.7.6 1.7-.6.2-2.3h-6.2l.3-2.6 5.2-2.1h-6.3l-.4-3.3z"
            fill="#FFF"
          />
        </svg>
      );
    case "javascript":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="26" height="26" rx="4" fill="#F7DF1E" />
          <path
            d="M14 14v8.5c0 2-1 3-2.8 3-1.3 0-2.2-.7-2.7-1.6l2-1.2c.3.5.6.8 1.1.8.6 0 .9-.3.9-1.2V14H14zm4.2 8.2c.5.9 1.3 1.4 2.5 1.4 1.1 0 1.8-.5 1.8-1.2 0-.8-.6-1.1-1.8-1.6l-.7-.3c-1.8-.7-2.9-1.6-2.9-3.4 0-1.7 1.3-3 3.4-3 1.5 0 2.6.5 3.3 1.9l-1.8 1.2c-.4-.7-.8-1-.15-1-.7 0-1.1.4-1.1 1 0 .7.4 1 1.5 1.4l.7.3c2 .8 3.2 1.7 3.2 3.6 0 2-1.6 3.2-3.8 3.2-2.1 0-3.5-1-4.2-2.4l1.9-1.1z"
            fill="#111211"
          />
        </svg>
      );
    case "typescript":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="26" height="26" rx="4" fill="#3178C6" />
          <path
            d="M9 14h7v2.2h-2.3V24h-2.4v-7.8H9V14zm9.2 8.1c.6.9 1.4 1.4 2.5 1.4 1 0 1.6-.4 1.6-1 0-.7-.5-1-1.7-1.5l-.6-.3c-1.7-.7-2.7-1.6-2.7-3.3 0-1.6 1.3-2.8 3.2-2.8 1.4 0 2.4.5 3.1 1.7l-1.7 1.1c-.4-.6-.8-.9-1.4-.9-.6 0-1 .4-1 .9 0 .6.4.9 1.4 1.3l.6.3c1.9.8 3 1.6 3 3.4 0 1.9-1.5 3-3.6 3-2 0-3.3-.9-4-2.2l1.9-1.1z"
            fill="#FFF"
          />
        </svg>
      );
    case "react":
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="2.6" fill="#61DAFB" />
          <ellipse
            cx="16"
            cy="16"
            rx="12"
            ry="4.6"
            fill="none"
            stroke="#61DAFB"
            strokeWidth="1.5"
          />
          <ellipse
            cx="16"
            cy="16"
            rx="12"
            ry="4.6"
            fill="none"
            stroke="#61DAFB"
            strokeWidth="1.5"
            transform="rotate(60 16 16)"
          />
          <ellipse
            cx="16"
            cy="16"
            rx="12"
            ry="4.6"
            fill="none"
            stroke="#61DAFB"
            strokeWidth="1.5"
            transform="rotate(120 16 16)"
          />
        </svg>
      );
    case "nextjs":
      return (
        <svg {...common}>
          <circle
            cx="16"
            cy="16"
            r="12.5"
            fill="#111211"
            stroke="#FFF"
            strokeWidth="1.5"
          />
          <path
            d="M11.5 22V10l11 13.5M20.5 10v7.5"
            fill="none"
            stroke="#FFF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "tailwind":
      return (
        <svg {...common}>
          <path
            d="M16 9c-3.5 0-5.7 1.8-6.6 5.3 1.3-1.8 2.8-2.4 4.6-2 1 .2 1.7 1 2.5 1.8 1.3 1.3 2.8 2.8 6 2.8 3.5 0 5.7-1.8 6.6-5.3-1.3 1.8-2.8 2.4-4.6 2-1-.2-1.7-1-2.5-1.8C20.7 10.5 19.2 9 16 9zM9.5 17c-3.5 0-5.7 1.8-6.6 5.3 1.3-1.8 2.8-2.4 4.6-2 1 .2 1.7 1 2.5 1.8 1.3 1.3 2.8 2.8 6 2.8 3.5 0 5.7-1.8 6.6-5.3-1.3 1.8-2.8 2.4-4.6 2-1-.2-1.7-1-2.5-1.8C14.2 18.5 12.7 17 9.5 17z"
            fill="#06B6D4"
          />
        </svg>
      );
    case "redux":
      return (
        <svg {...common}>
          <circle cx="11" cy="21" r="2.2" fill="#9B72E0" />
          <circle cx="21" cy="21" r="2.2" fill="#9B72E0" />
          <circle cx="16" cy="10" r="2.2" fill="#9B72E0" />
          <path
            d="M11 21c-3-4-1-10 5-11M21 21c-4 3-10 1-10-5M16 10c4 2 6 8 5 11"
            fill="none"
            stroke="#9B72E0"
            strokeWidth="1.6"
          />
        </svg>
      );
    case "rtk-query":
      return (
        <svg {...common}>
          <path
            d="M7 13h14l-3.5-3.5M25 19H11l3.5 3.5"
            fill="none"
            stroke="#9B72E0"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "python":
      return (
        <svg {...common}>
          <path
            d="M16 4c-5 0-4.7 2.2-4.7 2.2v2.3h4.8v.8H9.2S6 8.9 6 14s2.8 4.9 2.8 4.9h1.7v-2.4s-.1-2.8 2.7-2.8h4.7s2.6 0 2.6-2.5V6.6S20.9 4 16 4zm-2.6 1.5c.5 0 .9.4.9.9s-.4.9-.9.9-.9-.4-.9-.9.4-.9.9-.9z"
            fill="#3776AB"
          />
          <path
            d="M16 28c5 0 4.7-2.2 4.7-2.2v-2.3h-4.8v-.8h6.9s3.2.4 3.2-4.7-2.8-4.9-2.8-4.9h-1.7v2.4s.1 2.8-2.7 2.8h-4.7s-2.6 0-2.6 2.5v4.6S11.1 28 16 28zm2.6-1.5c-.5 0-.9-.4-.9-.9s.4-.9.9-.9.9.4.9.9-.4.9-.9.9z"
            fill="#FFD43B"
          />
        </svg>
      );
    case "fastapi":
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="12.5" fill="#009688" />
          <polygon points="17,7 10,17 15,17 14,25 22,15 17,15" fill="#FFF" />
        </svg>
      );
    case "nodejs":
      return (
        <svg {...common}>
          <polygon
            points="16,3 27,9.5 27,22.5 16,29 5,22.5 5,9.5"
            fill="#5FA04E"
          />
          <path
            d="M12.5 20v-8l7 8v-8"
            fill="none"
            stroke="#FFF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "express":
      return (
        <svg {...common}>
          <rect
            x="3"
            y="6"
            width="26"
            height="20"
            rx="4"
            fill="#141514"
            stroke="#E6E0D4"
            strokeWidth="1.2"
          />
          <text
            x="16"
            y="19.5"
            textAnchor="middle"
            fill="#E6E0D4"
            fontSize="11"
            fontFamily="var(--font-mono)"
            fontWeight="600"
          >
            ex
          </text>
        </svg>
      );
    case "rest-apis":
      return (
        <svg {...common}>
          <circle cx="8" cy="16" r="3.5" fill="#D4AD68" />
          <circle cx="24" cy="10" r="3.5" fill="#D4AD68" />
          <circle cx="24" cy="22" r="3.5" fill="#D4AD68" />
          <path
            d="M11.5 14.8l9-3.6M11.5 17.2l9 3.6"
            stroke="#D4AD68"
            strokeWidth="1.6"
          />
        </svg>
      );
    case "jwt":
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="3" fill="#FFF" />
          <line
            x1="16"
            y1="4"
            x2="16"
            y2="11"
            stroke="#00F2E6"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <line
            x1="16"
            y1="21"
            x2="16"
            y2="28"
            stroke="#FB015B"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <line
            x1="5.6"
            y1="10"
            x2="11.6"
            y2="13.5"
            stroke="#FB015B"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <line
            x1="20.4"
            y1="18.5"
            x2="26.4"
            y2="22"
            stroke="#00F2E6"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <line
            x1="26.4"
            y1="10"
            x2="20.4"
            y2="13.5"
            stroke="#D63AFF"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <line
            x1="11.6"
            y1="18.5"
            x2="5.6"
            y2="22"
            stroke="#D63AFF"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      );
    case "mongodb":
      return (
        <svg {...common}>
          <path
            d="M16 4c-4.5 5.5-6.5 10.5-6.5 14.5 0 4.5 2.8 7.5 6.5 9.5 3.7-2 6.5-5 6.5-9.5C22.5 14.5 20.5 9.5 16 4z"
            fill="#47A248"
          />
          <line
            x1="16"
            y1="10"
            x2="16"
            y2="27"
            stroke="#A6E3A6"
            strokeWidth="1.3"
          />
        </svg>
      );
    case "postgresql":
      return (
        <svg {...common}>
          <ellipse
            cx="16"
            cy="15"
            rx="9"
            ry="9.5"
            fill="none"
            stroke="#5B86F7"
            strokeWidth="2"
          />
          <path
            d="M12 13v8c0 2 1.5 3.5 3.5 3.5h1"
            fill="none"
            stroke="#5B86F7"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="19" cy="13" r="1.4" fill="#5B86F7" />
        </svg>
      );
    case "redis":
      return (
        <svg {...common}>
          <polygon points="16,5 27,10 16,15 5,10" fill="#FF4438" />
          <polygon points="5,15 16,20 27,15 16,17.5" fill="#D82C20" />
          <polygon points="5,20 16,25 27,20 16,22.5" fill="#FF4438" />
        </svg>
      );
    case "mysql":
      return (
        <svg {...common}>
          <ellipse
            cx="16"
            cy="9"
            rx="9"
            ry="3.5"
            fill="none"
            stroke="#5C97C4"
            strokeWidth="1.8"
          />
          <path
            d="M7 9v14c0 2 4 3.5 9 3.5s9-1.5 9-3.5V9"
            fill="none"
            stroke="#5C97C4"
            strokeWidth="1.8"
          />
          <path
            d="M7 16c0 2 4 3.5 9 3.5s9-1.5 9-3.5"
            fill="none"
            stroke="#5C97C4"
            strokeWidth="1.4"
          />
        </svg>
      );
    case "docker":
      return (
        <svg {...common}>
          <rect x="8" y="12" width="4" height="4" fill="#2496ED" />
          <rect x="13" y="12" width="4" height="4" fill="#2496ED" />
          <rect x="18" y="12" width="4" height="4" fill="#2496ED" />
          <rect x="13" y="7" width="4" height="4" fill="#2496ED" />
          <path d="M5 17h21c0 5-4 8-10.5 8S5 22 5 17z" fill="#2496ED" />
        </svg>
      );
    case "git":
      return (
        <svg {...common}>
          <rect
            x="7"
            y="7"
            width="18"
            height="18"
            rx="3"
            fill="#F05032"
            transform="rotate(45 16 16)"
          />
          <circle cx="16" cy="11" r="1.8" fill="#FFF" />
          <circle cx="16" cy="21" r="1.8" fill="#FFF" />
          <circle cx="20.5" cy="15.5" r="1.8" fill="#FFF" />
          <path
            d="M16 12.8v6.4M16 12.8l3.5 2.2"
            stroke="#FFF"
            strokeWidth="1.5"
          />
        </svg>
      );
    case "github":
      return (
        <svg {...common}>
          <path
            d="M16 4C9.4 4 4 9.4 4 16c0 5.3 3.4 9.8 8.2 11.4.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.6-4-1.6-.5-1.4-1.3-1.8-1.3-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.4 11.4 0 016 0C21.3 8 22.3 8.3 22.3 8.3c.7 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0028 16c0-6.6-5.4-12-12-12z"
            fill="#FFF"
          />
        </svg>
      );
    case "cicd":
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
    case "socketio":
      return (
        <svg {...common}>
          <circle
            cx="16"
            cy="16"
            r="12"
            fill="none"
            stroke="#FFF"
            strokeWidth="1.8"
          />
          <polygon points="18,8 11,17 16,17 14,24 21,15 16,15" fill="#FFF" />
        </svg>
      );
    case "webrtc":
      return (
        <svg {...common}>
          <circle
            cx="16"
            cy="16"
            r="10"
            fill="none"
            stroke="#E6E0D4"
            strokeWidth="1.4"
          />
          <circle cx="16" cy="6" r="3" fill="#789FCB" />
          <circle cx="8" cy="21" r="3" fill="#75B99A" />
          <circle cx="24" cy="21" r="3" fill="#D4AD68" />
        </svg>
      );
    case "cloudinary":
      return (
        <svg {...common}>
          <path
            d="M23 14a6 6 0 00-11.6-1.5A4.5 4.5 0 008.5 21h14a4 4 0 00.5-7z"
            fill="#5B73F2"
          />
          <path
            d="M16 19v-6m-2.5 2.5L16 13l2.5 2.5"
            fill="none"
            stroke="#FFF"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "playwright":
      return (
        <svg {...common}>
          <path d="M5 8h10v10c0 3-2.5 5-5 5s-5-2-5-5V8z" fill="#E2574C" />
          <path d="M17 6h10v10c0 3-2.5 5-5 5s-5-2-5-5V6z" fill="#2EAD33" />
        </svg>
      );
    case "pytest":
      return (
        <svg {...common}>
          <rect x="6" y="6" width="4" height="20" rx="1" fill="#0A9EDC" />
          <rect x="12" y="6" width="4" height="15" rx="1" fill="#C77C70" />
          <rect x="18" y="6" width="4" height="18" rx="1" fill="#75B99A" />
          <rect x="24" y="6" width="4" height="11" rx="1" fill="#D4AD68" />
        </svg>
      );
    case "vitest":
      return (
        <svg {...common}>
          <path
            d="M6 7l10 19L26 7"
            fill="none"
            stroke="#84BD1F"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polygon
            points="17,8 13,15 16.5,15 15,21 20,13 16.5,13"
            fill="#FCC72B"
          />
        </svg>
      );
    case "postman":
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="12" fill="#FF6C37" />
          <path
            d="M11 20l9-9m0 0h-5m5 0v5"
            fill="none"
            stroke="#FFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "groq":
      return (
        <svg {...common}>
          <polygon
            points="16,4 26.5,10 26.5,22 16,28 5.5,22 5.5,10"
            fill="none"
            stroke="#F55036"
            strokeWidth="2.2"
          />
          <circle cx="16" cy="16" r="4" fill="#F55036" />
        </svg>
      );
    case "llm-integration":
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
    case "stripe":
      return (
        <svg {...common}>
          <rect x="4" y="4" width="24" height="24" rx="5" fill="#635BFF" />
          <path
            d="M15.4 13.3c0-.9.8-1.3 2-1.3 1.7 0 3.7.5 5.2 1.4V9.2c-1.7-.7-3.4-1-5.2-1-4.1 0-6.9 2.1-6.9 5.6 0 5.4 7.5 4.5 7.5 6.9 0 1-.9 1.4-2.2 1.4-1.9 0-4.2-.8-6-1.8v4.3c2 .9 4 1.3 6 1.3 4.2 0 7.1-2 7.1-5.6 0-5.8-7.5-4.8-7.5-7z"
            fill="#FFF"
          />
        </svg>
      );
    case "shopify":
      return (
        <svg {...common}>
          <path
            d="M23 9l-2-4h-3l-1 2h-2l-1-2h-3l-2 4-2 17h18L23 9z"
            fill="#95BF47"
          />
          <path
            d="M16 14c-1.5 0-2.5.8-2.5 2s1 1.7 2.4 2c1.2.3 1.8.6 1.8 1.3 0 .8-.7 1.3-1.8 1.3-1 0-2-.4-2.8-1l-.6 2c.9.6 2 .9 3.3.9 2.2 0 3.7-1.1 3.7-2.8 0-1.6-1-2.2-2.6-2.6-1.1-.3-1.6-.6-1.6-1.2 0-.6.5-1 1.4-1 .8 0 1.6.2 2.2.6l.6-1.9c-.7-.4-1.6-.6-2.5-.6z"
            fill="#FFF"
          />
        </svg>
      );
    case "quickbooks":
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="12.5" fill="#2CA01C" />
          <text
            x="16"
            y="20"
            textAnchor="middle"
            fill="#FFF"
            fontSize="11"
            fontFamily="var(--font-sans)"
            fontWeight="700"
          >
            qb
          </text>
        </svg>
      );
    case "plaid":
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
    default:
      return (
        <svg {...common}>
          <circle
            cx="16"
            cy="16"
            r="10"
            fill="none"
            stroke="#D4AD68"
            strokeWidth="1.8"
          />
        </svg>
      );
  }
}
