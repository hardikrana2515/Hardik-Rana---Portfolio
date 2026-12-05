"use client";

import type { FlowNodeFamily } from "@/lib/flow-explorer";

interface IsometricNodeArtProps {
  family: FlowNodeFamily;
  isActive: boolean;
  isProcessing: boolean;
  accentColor?: string;
}

/**
 * Original Studio-Lit Carbon & Brass three-plane isometric SVG hardware illustrations.
 * Higher contrast surface steps, specular ridge highlights, grounded shadows, and crisp hardware silhouettes.
 */
export function IsometricNodeArt({
  family,
  isActive,
  isProcessing,
  accentColor = "#c7a66b",
}: IsometricNodeArtProps) {
  const stroke = isProcessing ? accentColor : isActive ? "#b5965d" : "#52554c";
  const topFill = isProcessing ? "#3a3c34" : isActive ? "#2c2e28" : "#22241f";
  const leftFill = isProcessing ? "#242621" : isActive ? "#1c1e1a" : "#151714";
  const rightFill = isProcessing ? "#161714" : isActive ? "#121311" : "#0e0f0d";
  const led = isProcessing ? accentColor : isActive ? "#c7a66b" : "#5e6158";
  const ridgeHighlight = isActive
    ? "rgba(230,224,212,0.28)"
    : "rgba(230,224,212,0.12)";

  // Grounded contact shadow + shared isometric plinth
  const plinth = (
    <g>
      <polygon
        points="0,-16 46,6 0,28 -46,6"
        fill="rgba(0,0,0,0.65)"
        transform="translate(0, 18)"
      />
      <polygon
        points="0,-16 44,5 0,26 -44,5"
        fill={topFill}
        stroke={stroke}
        strokeWidth={isProcessing ? 1.5 : 1}
      />
      <polygon
        points="-44,5 0,26 0,38 -44,17"
        fill={leftFill}
        stroke={stroke}
        strokeWidth={0.95}
      />
      <polygon
        points="44,5 0,26 0,38 44,17"
        fill={rightFill}
        stroke={stroke}
        strokeWidth={0.95}
      />
      {/* Specular front ridge */}
      <polyline
        points="-44,5 0,26 44,5"
        fill="none"
        stroke={ridgeHighlight}
        strokeWidth={1}
      />
    </g>
  );

  switch (family) {
    case "laptop":
      return (
        <g>
          <polygon
            points="0,-10 46,12 0,34 -46,12"
            fill="rgba(0,0,0,0.65)"
            transform="translate(0, 12)"
          />
          {/* Unibody Base */}
          <polygon
            points="0,-10 44,11 0,32 -44,11"
            fill={topFill}
            stroke={stroke}
            strokeWidth={isProcessing ? 1.5 : 1}
          />
          <polygon
            points="-44,11 0,32 0,39 -44,18"
            fill={leftFill}
            stroke={stroke}
            strokeWidth={0.95}
          />
          <polygon
            points="44,11 0,32 0,39 44,18"
            fill={rightFill}
            stroke={stroke}
            strokeWidth={0.95}
          />
          {/* Keyboard recess */}
          <polygon
            points="-22,6 0,-4 22,6 0,17"
            fill="#101110"
            stroke="#3a3c36"
            strokeWidth={0.7}
          />
          {/* Angled Lid */}
          <polygon
            points="-32,-5 -4,-48 38,-27 10,16"
            fill="#141513"
            stroke={stroke}
            strokeWidth={1.25}
          />
          <polygon
            points="-26,-6 -2,-42 32,-25 8,11"
            fill="#080908"
            stroke={led}
            strokeWidth={0.75}
          />
          {/* UI Message Bars inside screen */}
          <line
            x1="-12"
            y1="-22"
            x2="16"
            y2="-8"
            stroke={led}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
          <line
            x1="-16"
            y1="-14"
            x2="8"
            y2="-2"
            stroke="#6f7368"
            strokeWidth={1.2}
            strokeLinecap="round"
          />
          <line
            x1="-18"
            y1="-7"
            x2="2"
            y2="3"
            stroke="#4b4e46"
            strokeWidth={1.1}
            strokeLinecap="round"
          />
        </g>
      );

    case "smartphone":
      return (
        <g>
          {plinth}
          <polygon
            points="-15,-38 15,-23 15,15 -15,0"
            fill="#161715"
            stroke={stroke}
            strokeWidth={1.25}
          />
          <polygon
            points="15,-23 21,-26 21,12 15,15"
            fill={rightFill}
            stroke={stroke}
            strokeWidth={0.95}
          />
          <polygon
            points="-15,-38 -9,-41 21,-26 15,-23"
            fill={topFill}
            stroke={stroke}
            strokeWidth={0.95}
          />
          <polygon
            points="-11,-32 11,-21 11,10 -11,-1"
            fill="#070807"
            stroke={led}
            strokeWidth={0.7}
          />
          <circle cx="0" cy="-11" r="2.6" fill={led} />
        </g>
      );

    case "api":
      return (
        <g>
          <polygon
            points="0,-16 44,6 0,28 -44,6"
            fill="rgba(0,0,0,0.7)"
            transform="translate(0, 22)"
          />
          {/* Top face */}
          <polygon
            points="0,-42 40,-22 0,-2 -40,-22"
            fill={topFill}
            stroke={stroke}
            strokeWidth={isProcessing ? 1.5 : 1.1}
          />
          {/* Left face */}
          <polygon
            points="-40,-22 0,-2 0,36 -40,16"
            fill={leftFill}
            stroke={stroke}
            strokeWidth={1}
          />
          {/* Right face */}
          <polygon
            points="40,-22 0,-2 0,36 40,16"
            fill={rightFill}
            stroke={stroke}
            strokeWidth={1}
          />
          {/* Top ridge highlight */}
          <polyline
            points="-40,-22 0,-2 40,-22"
            fill="none"
            stroke={ridgeHighlight}
            strokeWidth={1.1}
          />
          {/* Server blade slots */}
          <line
            x1="-30"
            y1="-10"
            x2="-7"
            y2="1"
            stroke={led}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <line
            x1="-30"
            y1="-1"
            x2="-7"
            y2="10"
            stroke={isActive ? "#8b8e83" : "#66695f"}
            strokeWidth={1.4}
            strokeLinecap="round"
          />
          <line
            x1="-30"
            y1="8"
            x2="-7"
            y2="19"
            stroke="#52554c"
            strokeWidth={1.4}
            strokeLinecap="round"
          />
          {/* Top API routing glyph */}
          <polygon
            points="0,-30 14,-23 0,-16 -14,-23"
            fill="rgba(199,166,107,0.14)"
            stroke={led}
            strokeWidth={1}
          />
          {/* Right-side status LEDs */}
          <circle cx="24" cy="-6" r="2.8" fill={led} />
          <circle
            cx="24"
            cy="3"
            r="2"
            fill={isActive ? led : "#52554c"}
            opacity={0.75}
          />
          <circle cx="24" cy="11" r="1.8" fill="#52554c" />
        </g>
      );

    case "redis":
      return (
        <g>
          <polygon
            points="0,-14 42,6 0,26 -42,6"
            fill="rgba(0,0,0,0.65)"
            transform="translate(0, 14)"
          />
          {/* Lower memory layer */}
          <polygon
            points="0,-24 40,-5 0,14 -40,-5"
            fill={topFill}
            stroke={stroke}
            strokeWidth={1}
          />
          <polygon
            points="-40,-5 0,14 0,23 -40,4"
            fill={leftFill}
            stroke={stroke}
            strokeWidth={0.95}
          />
          <polygon
            points="40,-5 0,14 0,23 40,4"
            fill={rightFill}
            stroke={stroke}
            strokeWidth={0.95}
          />
          {/* Upper memory layer */}
          <polygon
            points="0,-36 40,-17 0,2 -40,-17"
            fill={topFill}
            stroke={stroke}
            strokeWidth={isProcessing ? 1.5 : 1.1}
          />
          <polygon
            points="-40,-17 0,2 0,10 -40,-9"
            fill={leftFill}
            stroke={stroke}
            strokeWidth={0.95}
          />
          <polygon
            points="40,-17 0,2 0,10 40,-9"
            fill={rightFill}
            stroke={stroke}
            strokeWidth={0.95}
          />
          {/* Memory matrix diamond + fast-path bolt */}
          <polygon
            points="0,-25 18,-16 0,-7 -18,-16"
            fill="rgba(199,166,107,0.16)"
            stroke={led}
            strokeWidth={1.25}
          />
          <polyline
            points="2,-21 -3,-16 3,-16 -2,-11"
            fill="none"
            stroke={led}
            strokeWidth={1.3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      );

    case "mongodb":
      return (
        <g>
          <ellipse cx="0" cy="28" rx="38" ry="15" fill="rgba(0,0,0,0.65)" />
          {[15, 0, -15].map((dy, idx) => (
            <g key={idx} transform={`translate(0, ${dy})`}>
              <ellipse
                cx="0"
                cy="11"
                rx="34"
                ry="14"
                fill={rightFill}
                stroke={stroke}
                strokeWidth={0.95}
              />
              <path
                d="M -34,0 L -34,11 A 34,14 0 0,0 34,11 L 34,0 Z"
                fill={leftFill}
                stroke={stroke}
                strokeWidth={0.95}
              />
              <ellipse
                cx="0"
                cy="0"
                rx="34"
                ry="14"
                fill={topFill}
                stroke={idx === 2 && isProcessing ? accentColor : stroke}
                strokeWidth={idx === 2 ? 1.3 : 0.95}
              />
            </g>
          ))}
          <ellipse
            cx="0"
            cy="-15"
            rx="15"
            ry="6"
            fill="none"
            stroke={led}
            strokeWidth={1.2}
          />
        </g>
      );

    case "ai":
      return (
        <g>
          {plinth}
          {/* Faceted Neural Compute Prism */}
          <polygon
            points="0,-42 26,-16 0,6 -26,-16"
            fill="#1c1e1a"
            stroke={stroke}
            strokeWidth={1.3}
          />
          <polygon
            points="-26,-16 0,6 0,24 -26,2"
            fill={leftFill}
            stroke={stroke}
            strokeWidth={1}
          />
          <polygon
            points="26,-16 0,6 0,24 26,2"
            fill={rightFill}
            stroke={stroke}
            strokeWidth={1}
          />
          <polygon
            points="0,-28 13,-16 0,-4 -13,-16"
            fill={led}
            opacity={isProcessing ? 0.95 : 0.65}
          />
          <circle cx="0" cy="-16" r="3" fill="#090a09" />
          <circle cx="-15" cy="-16" r="1.6" fill={led} opacity={0.8} />
          <circle cx="15" cy="-16" r="1.6" fill={led} opacity={0.8} />
        </g>
      );

    case "crypto":
      return (
        <g>
          {plinth}
          <polygon
            points="0,-32 24,-19 24,6 0,19 -24,6 -24,-19"
            fill={topFill}
            stroke={stroke}
            strokeWidth={1.3}
          />
          <polygon
            points="0,-24 16,-15 16,3 0,12 -16,3 -16,-15"
            fill="#111211"
            stroke={led}
            strokeWidth={0.85}
            opacity={0.75}
          />
          <circle
            cx="0"
            cy="-8"
            r="5.5"
            fill="#090a09"
            stroke={led}
            strokeWidth={1.4}
          />
          <line
            x1="0"
            y1="-2.5"
            x2="0"
            y2="5.5"
            stroke={led}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </g>
      );

    case "media":
      return (
        <g>
          {plinth}
          <polygon
            points="-26,-28 26,-4 26,18 -26,-6"
            fill="#141513"
            stroke={stroke}
            strokeWidth={1.25}
          />
          <polygon
            points="-26,-28 -19,-32 33,-8 26,-4"
            fill={topFill}
            stroke={stroke}
            strokeWidth={0.95}
          />
          <polygon
            points="26,-4 33,-8 33,14 26,18"
            fill={rightFill}
            stroke={stroke}
            strokeWidth={0.95}
          />
          <circle
            cx="0"
            cy="-5"
            r="7.5"
            fill="#070807"
            stroke={led}
            strokeWidth={1.3}
          />
          <circle cx="0" cy="-5" r="2.8" fill={led} />
        </g>
      );

    case "document":
      return (
        <g>
          {plinth}
          <polygon
            points="-22,-22 14,-4 14,14 -22,-4"
            fill="#191a18"
            stroke={stroke}
            strokeWidth={1}
          />
          <polygon
            points="-14,-30 22,-12 22,6 -14,-12"
            fill={topFill}
            stroke={stroke}
            strokeWidth={1.25}
          />
          <line
            x1="-6"
            y1="-20"
            x2="13"
            y2="-10.5"
            stroke={led}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
          <line
            x1="-6"
            y1="-14"
            x2="10"
            y2="-6"
            stroke={isActive ? "#8b8e83" : "#66695f"}
            strokeWidth={1.2}
            strokeLinecap="round"
          />
        </g>
      );

    default:
      return plinth;
  }
}
