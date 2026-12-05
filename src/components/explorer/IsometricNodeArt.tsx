"use client";

import type { FlowNodeFamily } from "@/lib/flow-explorer";

interface IsometricNodeArtProps {
  family: FlowNodeFamily;
  isActive: boolean;
  isProcessing: boolean;
}

interface MaterialPalette {
  top: string;
  left: string;
  right: string;
  stroke: string;
  highlight: string;
  led: string;
}

export function getFamilyAccentColor(family: FlowNodeFamily): string {
  switch (family) {
    case "laptop":
    case "smartphone":
      return "#789FCB"; // Steel Blue
    case "api":
      return "#D4AD68"; // Warm Amber
    case "redis":
      return "#C77C70"; // Terracotta
    case "mongodb":
      return "#75B99A"; // Jade Green
    case "ai":
      return "#8D80B5"; // Muted Lavender
    case "crypto":
    case "media":
      return "#70B6BE"; // Mineral Cyan
    case "document":
      return "#75B99A"; // Jade Green + Ivory
  }
}

function getPalette(
  family: FlowNodeFamily,
  isActive: boolean
): MaterialPalette {
  switch (family) {
    case "laptop":
    case "smartphone":
      return {
        top: isActive ? "#4A6B8F" : "#354D68",
        left: isActive ? "#334C67" : "#25374B",
        right: isActive ? "#23364B" : "#1A2838",
        stroke: isActive ? "#A8C6E5" : "#5D7FA3",
        highlight: "#789FCB",
        led: isActive ? "#B5D3F2" : "#789FCB",
      };
    case "api":
      return {
        top: isActive ? "#A88444" : "#7A6032",
        left: isActive ? "#785C2C" : "#594421",
        right: isActive ? "#523E1D" : "#3D2E16",
        stroke: isActive ? "#E8CA91" : "#A8884E",
        highlight: "#D4AD68",
        led: isActive ? "#F2D79F" : "#D4AD68",
      };
    case "redis":
      return {
        top: isActive ? "#9E5C52" : "#75443C",
        left: isActive ? "#734038" : "#542F29",
        right: isActive ? "#4F2B25" : "#3B201C",
        stroke: isActive ? "#E0A399" : "#9E645A",
        highlight: "#C77C70",
        led: isActive ? "#F0B8AF" : "#C77C70",
      };
    case "mongodb":
      return {
        top: isActive ? "#528F73" : "#3B6954",
        left: isActive ? "#3A6853" : "#2A4C3C",
        right: isActive ? "#264738" : "#1D362A",
        stroke: isActive ? "#9FD6BD" : "#5C967B",
        highlight: "#75B99A",
        led: isActive ? "#B2E6CE" : "#75B99A",
      };
    case "ai":
      return {
        top: isActive ? "#6C6091" : "#50476B",
        left: isActive ? "#4D4469" : "#39324F",
        right: isActive ? "#342E47" : "#262236",
        stroke: isActive ? "#B5ABD6" : "#7A6FA1",
        highlight: "#8D80B5",
        led: isActive ? "#CCC4EB" : "#8D80B5",
      };
    case "crypto":
    case "media":
      return {
        top: isActive ? "#4E8991" : "#39656B",
        left: isActive ? "#366269" : "#28494E",
        right: isActive ? "#244449" : "#1B3336",
        stroke: isActive ? "#9BD3DA" : "#5B959C",
        highlight: "#70B6BE",
        led: isActive ? "#B5E6EC" : "#70B6BE",
      };
    case "document":
      return {
        top: isActive ? "#528F73" : "#3B6954",
        left: isActive ? "#3A6853" : "#2A4C3C",
        right: isActive ? "#264738" : "#1D362A",
        stroke: isActive ? "#E6E0D4" : "#8ABFA6",
        highlight: "#E6E0D4",
        led: isActive ? "#E6E0D4" : "#9FD6BD",
      };
  }
}

/**
 * Rounded isometric plinth with curved corners and grounded ambient shadow.
 */
function RoundedPlinth({
  p,
  yOffset = 0,
}: {
  p: MaterialPalette;
  yOffset?: number;
}) {
  return (
    <g transform={`translate(0, ${yOffset})`}>
      <ellipse cx="0" cy="24" rx="54" ry="23" fill="rgba(0,0,0,0.52)" />
      {/* Top rounded diamond */}
      <path
        d="M -6,-15 Q 0,-18 6,-15 L 44,3 Q 50,6 44,9 L 6,27 Q 0,30 -6,27 L -44,9 Q -50,6 -44,3 Z"
        fill={p.top}
        stroke={p.stroke}
        strokeWidth={1.25}
      />
      {/* Left curved bevel */}
      <path
        d="M -47,7 L -47,16 Q -47,19 -44,21 L -6,39 Q -2,41 0,41 L 0,29 Q -2,29 -6,27 L -44,9 Q -47,8 -47,7 Z"
        fill={p.left}
        stroke={p.stroke}
        strokeWidth={1}
      />
      {/* Right curved bevel */}
      <path
        d="M 47,7 L 47,16 Q 47,19 44,21 L 6,39 Q 2,41 0,41 L 0,29 Q 2,29 6,27 L 44,9 Q 47,8 47,7 Z"
        fill={p.right}
        stroke={p.stroke}
        strokeWidth={1}
      />
      {/* Specular front rim */}
      <path
        d="M -44,9 L -6,27 Q 0,30 6,27 L 44,9"
        fill="none"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth={1}
        strokeLinecap="round"
      />
    </g>
  );
}

/**
 * Original Chromatic Rounded Isometric SVG Hardware Illustrations.
 * Designed with curved geometry, three-plane shading, and GSAP-animatable subparts.
 */
export function IsometricNodeArt({
  family,
  isActive,
  isProcessing,
}: IsometricNodeArtProps) {
  const p = getPalette(family, isActive || isProcessing);
  const opacity = isActive || isProcessing ? 1 : 0.8;

  switch (family) {
    case "laptop":
      return (
        <g opacity={opacity}>
          <ellipse cx="0" cy="28" rx="56" ry="24" fill="rgba(0,0,0,0.55)" />
          {/* Rounded Unibody Base */}
          <path
            d="M -6,-10 Q 0,-13 6,-10 L 45,9 Q 51,12 45,15 L 6,34 Q 0,37 -6,34 L -45,15 Q -51,12 -45,9 Z"
            fill={p.top}
            stroke={p.stroke}
            strokeWidth={1.3}
          />
          <path
            d="M -48,13 L -48,20 Q -48,23 -45,24 L -6,42 Q -2,44 0,44 L 0,35 Q -2,35 -6,34 L -45,15 Z"
            fill={p.left}
            stroke={p.stroke}
            strokeWidth={1}
          />
          <path
            d="M 48,13 L 48,20 Q 48,23 45,24 L 6,42 Q 2,44 0,44 L 0,35 Q 2,35 6,34 L 45,15 Z"
            fill={p.right}
            stroke={p.stroke}
            strokeWidth={1}
          />
          {/* Keyboard recess */}
          <path
            d="M -22,7 Q 0,-4 22,7 Q 0,18 -22,7 Z"
            fill="#141C26"
            stroke={p.stroke}
            strokeWidth={0.7}
            opacity={0.75}
          />
          {/* Rounded Angled Lid */}
          <path
            d="M -33,-8 Q -35,-12 -31,-17 L -7,-49 Q -3,-54 2,-51 L 39,-32 Q 44,-29 41,-24 L 15,12 Q 11,17 5,14 Z"
            fill={p.left}
            stroke={p.stroke}
            strokeWidth={1.35}
          />
          {/* Screen */}
          <g data-node-part="screen">
            <path
              d="M -27,-9 L -4,-42 Q -2,-45 2,-43 L 32,-27 Q 35,-25 33,-22 L 10,8 Q 8,11 4,9 Z"
              fill="#0E151E"
              stroke={p.led}
              strokeWidth={0.85}
            />
            <line
              x1="-12"
              y1="-24"
              x2="18"
              y2="-9"
              stroke={p.led}
              strokeWidth={2.2}
              strokeLinecap="round"
            />
            <line
              x1="-16"
              y1="-15"
              x2="10"
              y2="-2"
              stroke={p.highlight}
              strokeWidth={1.6}
              strokeLinecap="round"
            />
            <circle cx="-18" cy="-8" r="2.2" fill={p.led} />
          </g>
        </g>
      );

    case "smartphone":
      return (
        <g opacity={opacity}>
          <RoundedPlinth p={p} yOffset={6} />
          <g data-node-part="core">
            {/* Rounded body */}
            <path
              d="M -17,-39 Q -17,-44 -12,-42 L 14,-29 Q 19,-26 19,-21 L 19,14 Q 19,19 14,17 L -12,4 Q -17,1 -17,-4 Z"
              fill={p.left}
              stroke={p.stroke}
              strokeWidth={1.35}
            />
            <path
              d="M 19,-21 L 25,-24 Q 25,-29 20,-32 L -6,-45 Q -10,-47 -13,-44 L -15,-42 L 14,-29 Q 19,-26 19,-21 Z"
              fill={p.top}
              stroke={p.stroke}
              strokeWidth={1}
            />
            <path
              d="M 19,-21 L 25,-24 L 25,11 Q 25,15 21,16 L 16,18 Q 19,17 19,14 Z"
              fill={p.right}
              stroke={p.stroke}
              strokeWidth={1}
            />
            {/* Screen */}
            <g data-node-part="screen">
              <path
                d="M -12,-33 L 13,-20 L 13,10 L -12,-3 Z"
                fill="#0D141D"
                stroke={p.led}
                strokeWidth={0.8}
              />
              <line
                x1="-7"
                y1="-19"
                x2="7"
                y2="-12"
                stroke={p.led}
                strokeWidth={2}
                strokeLinecap="round"
              />
              <circle
                data-node-part="led"
                cx="1"
                cy="-5"
                r="2.8"
                fill={p.led}
              />
            </g>
          </g>
        </g>
      );

    case "api":
      return (
        <g opacity={opacity}>
          <ellipse cx="0" cy="30" rx="54" ry="22" fill="rgba(0,0,0,0.55)" />
          {/* Rounded Server Chassis */}
          <path
            d="M -5,-44 Q 0,-47 5,-44 L 41,-26 Q 46,-23 41,-20 L 5,-2 Q 0,1 -5,-2 L -41,-20 Q -46,-23 -41,-26 Z"
            fill={p.top}
            stroke={p.stroke}
            strokeWidth={1.35}
          />
          <path
            d="M -44,-22 L -44,14 Q -44,18 -40,20 L -4,38 Q -1,40 0,40 L 0,-1 Q -1,-1 -5,-2 L -41,-20 Z"
            fill={p.left}
            stroke={p.stroke}
            strokeWidth={1.1}
          />
          <path
            d="M 44,-22 L 44,14 Q 44,18 40,20 L 4,38 Q 1,40 0,40 L 0,-1 Q 1,-1 5,-2 L 41,-20 Z"
            fill={p.right}
            stroke={p.stroke}
            strokeWidth={1.1}
          />
          {/* Top routing core */}
          <path
            data-node-part="core"
            d="M 0,-32 L 15,-24 L 0,-16 L -15,-24 Z"
            fill="rgba(255,255,255,0.12)"
            stroke={p.led}
            strokeWidth={1.2}
          />
          {/* Blade slots */}
          <g data-node-part="layer-1">
            <line
              x1="-33"
              y1="-10"
              x2="-9"
              y2="2"
              stroke={p.led}
              strokeWidth={2.4}
              strokeLinecap="round"
            />
            <line
              x1="-33"
              y1="0"
              x2="-9"
              y2="12"
              stroke={p.stroke}
              strokeWidth={1.8}
              strokeLinecap="round"
            />
            <line
              x1="-33"
              y1="10"
              x2="-9"
              y2="22"
              stroke={p.highlight}
              strokeWidth={1.6}
              strokeLinecap="round"
              opacity={0.75}
            />
          </g>
          {/* Status LEDs */}
          <circle data-node-part="led" cx="25" cy="-6" r="3.2" fill={p.led} />
          <circle cx="25" cy="5" r="2.2" fill={p.highlight} opacity={0.75} />
          <circle cx="25" cy="15" r="2" fill={p.stroke} opacity={0.55} />
        </g>
      );

    case "redis":
      return (
        <g opacity={opacity}>
          <ellipse cx="0" cy="28" rx="50" ry="20" fill="rgba(0,0,0,0.52)" />
          {/* Layer 1 (Bottom memory blade) */}
          <g data-node-part="layer-1">
            <path
              d="M -5,-14 Q 0,-17 5,-14 L 40,2 Q 45,5 40,8 L 5,24 Q 0,27 -5,24 L -40,8 Q -45,5 -40,2 Z"
              fill={p.top}
              stroke={p.stroke}
              strokeWidth={1.1}
            />
            <path
              d="M -42,5 L -42,13 Q -42,15 -39,17 L -5,33 Q -2,34 0,34 L 0,25 L -40,8 Z"
              fill={p.left}
              stroke={p.stroke}
              strokeWidth={0.95}
            />
            <path
              d="M 42,5 L 42,13 Q 42,15 39,17 L 5,33 Q 2,34 0,34 L 0,25 L 40,8 Z"
              fill={p.right}
              stroke={p.stroke}
              strokeWidth={0.95}
            />
          </g>
          {/* Layer 2 (Middle memory blade) */}
          <g data-node-part="layer-2">
            <path
              d="M -5,-27 Q 0,-30 5,-27 L 40,-11 Q 45,-8 40,-5 L 5,11 Q 0,14 -5,11 L -40,-5 Q -45,-8 -40,-11 Z"
              fill={p.top}
              stroke={p.stroke}
              strokeWidth={1.15}
            />
            <path
              d="M -42,-8 L -42,0 Q -42,2 -39,4 L -5,20 Q -2,21 0,21 L 0,12 L -40,-5 Z"
              fill={p.left}
              stroke={p.stroke}
              strokeWidth={0.95}
            />
            <path
              d="M 42,-8 L 42,0 Q 42,2 39,4 L 5,20 Q 2,21 0,21 L 0,12 L 40,-5 Z"
              fill={p.right}
              stroke={p.stroke}
              strokeWidth={0.95}
            />
          </g>
          {/* Layer 3 (Top memory blade + lightning core) */}
          <g data-node-part="layer-3">
            <path
              d="M -5,-40 Q 0,-43 5,-40 L 40,-24 Q 45,-21 40,-18 L 5,-2 Q 0,1 -5,-2 L -40,-18 Q -45,-21 -40,-24 Z"
              fill={p.top}
              stroke={p.stroke}
              strokeWidth={1.3}
            />
            <path
              d="M -42,-21 L -42,-13 Q -42,-11 -39,-9 L -5,7 Q -2,8 0,8 L 0,-1 L -40,-18 Z"
              fill={p.left}
              stroke={p.stroke}
              strokeWidth={0.95}
            />
            <path
              d="M 42,-21 L 42,-13 Q 42,-11 39,-9 L 5,7 Q 2,8 0,8 L 0,-1 L 40,-18 Z"
              fill={p.right}
              stroke={p.stroke}
              strokeWidth={0.95}
            />
            <polyline
              data-node-part="led"
              points="3,-26 -3,-20 3,-20 -3,-14"
              fill="none"
              stroke={p.led}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>
      );

    case "mongodb":
      return (
        <g opacity={opacity}>
          <ellipse cx="0" cy="31" rx="44" ry="17" fill="rgba(0,0,0,0.52)" />
          {[
            { dy: 14, part: "layer-1" },
            { dy: -2, part: "layer-2" },
            { dy: -18, part: "layer-3" },
          ].map(({ dy, part }, idx) => (
            <g key={part} transform={`translate(0, ${dy})`}>
              <g data-node-part={part}>
                <ellipse
                  cx="0"
                  cy="12"
                  rx="38"
                  ry="15"
                  fill={p.right}
                  stroke={p.stroke}
                  strokeWidth={1}
                />
                <path
                  d="M -38,0 L -38,12 A 38,15 0 0,0 38,12 L 38,0 Z"
                  fill={p.left}
                  stroke={p.stroke}
                  strokeWidth={1}
                />
                <ellipse
                  cx="0"
                  cy="0"
                  rx="38"
                  ry="15"
                  fill={p.top}
                  stroke={p.stroke}
                  strokeWidth={idx === 2 ? 1.35 : 1}
                />
              </g>
            </g>
          ))}
          <ellipse
            data-node-part="core"
            cx="0"
            cy="-18"
            rx="16"
            ry="6.5"
            fill="rgba(255,255,255,0.12)"
            stroke={p.led}
            strokeWidth={1.35}
          />
          <circle data-node-part="led" cx="22" cy="-4" r="2.5" fill={p.led} />
        </g>
      );

    case "ai":
      return (
        <g opacity={opacity}>
          <RoundedPlinth p={p} yOffset={6} />
          <g data-node-part="core">
            {/* Rounded Faceted Neural Compute Core */}
            <path
              d="M -3,-44 Q 0,-47 3,-44 L 28,-19 Q 31,-16 28,-13 L 3,9 Q 0,12 -3,9 L -28,-13 Q -31,-16 -28,-19 Z"
              fill={p.top}
              stroke={p.stroke}
              strokeWidth={1.35}
            />
            <path
              d="M -29,-16 L -29,2 Q -29,5 -26,7 L -3,27 Q -1,29 0,29 L 0,11 L -28,-13 Z"
              fill={p.left}
              stroke={p.stroke}
              strokeWidth={1.1}
            />
            <path
              d="M 29,-16 L 29,2 Q 29,5 26,7 L 3,27 Q 1,29 0,29 L 0,11 L 28,-13 Z"
              fill={p.right}
              stroke={p.stroke}
              strokeWidth={1.1}
            />
            <path
              data-node-part="led"
              d="M 0,-29 L 14,-16 L 0,-3 L -14,-16 Z"
              fill={p.led}
              opacity={0.9}
            />
            <circle cx="0" cy="-16" r="3.2" fill="#1C1829" />
            <circle cx="-17" cy="-16" r="2" fill={p.led} />
            <circle cx="17" cy="-16" r="2" fill={p.led} />
          </g>
        </g>
      );

    case "crypto":
      return (
        <g opacity={opacity}>
          <RoundedPlinth p={p} yOffset={6} />
          <g data-node-part="core">
            {/* Rounded Hexagonal Security Shield */}
            <path
              d="M -4,-34 Q 0,-37 4,-34 L 25,-21 Q 28,-19 28,-15 L 28,4 Q 28,8 25,10 L 4,22 Q 0,25 -4,22 L -25,10 Q -28,8 -28,4 L -28,-15 Q -28,-19 -25,-21 Z"
              fill={p.left}
              stroke={p.stroke}
              strokeWidth={1.35}
            />
            <path
              d="M -2,-25 Q 0,-27 2,-25 L 18,-15 L 18,3 L 2,13 Q 0,15 -2,13 L -18,3 L -18,-15 Z"
              fill="#0D191B"
              stroke={p.led}
              strokeWidth={1}
            />
            <circle
              data-node-part="led"
              cx="0"
              cy="-8"
              r="5.5"
              fill="none"
              stroke={p.led}
              strokeWidth={1.8}
            />
            <line
              x1="0"
              y1="-2"
              x2="0"
              y2="6"
              stroke={p.led}
              strokeWidth={2}
              strokeLinecap="round"
            />
          </g>
        </g>
      );

    case "media":
      return (
        <g opacity={opacity}>
          <RoundedPlinth p={p} yOffset={6} />
          <g data-node-part="core">
            <path
              d="M -28,-27 Q -28,-32 -23,-30 L 25,-7 Q 30,-4 30,1 L 30,18 Q 30,22 25,20 L -23,-3 Q -28,-5 -28,-10 Z"
              fill={p.left}
              stroke={p.stroke}
              strokeWidth={1.3}
            />
            <path
              d="M -27,-31 L -19,-35 L 33,-11 L 27,-7 Z"
              fill={p.top}
              stroke={p.stroke}
              strokeWidth={1}
            />
            <path
              d="M 30,-7 L 36,-10 L 36,14 L 30,18 Z"
              fill={p.right}
              stroke={p.stroke}
              strokeWidth={1}
            />
            <circle
              data-node-part="led"
              cx="1"
              cy="-5"
              r="9"
              fill="#0D191B"
              stroke={p.led}
              strokeWidth={1.4}
            />
            <circle cx="1" cy="-5" r="3.4" fill={p.led} />
          </g>
        </g>
      );

    case "document":
      return (
        <g opacity={opacity}>
          <RoundedPlinth p={p} yOffset={6} />
          <g data-node-part="layer-1">
            <path
              d="M -24,-22 Q -24,-26 -20,-24 L 14,-7 Q 17,-5 17,-1 L 17,15 Q 17,18 14,16 L -20,-1 Q -24,-3 -24,-7 Z"
              fill="#2D4A3D"
              stroke={p.stroke}
              strokeWidth={1}
            />
          </g>
          <g data-node-part="core">
            <path
              d="M -15,-32 Q -15,-36 -11,-34 L 23,-17 Q 26,-15 26,-11 L 26,6 Q 26,9 23,7 L -11,-10 Q -15,-12 -15,-16 Z"
              fill="#EAE4D8"
              stroke="#75B99A"
              strokeWidth={1.35}
            />
            <line
              x1="-7"
              y1="-21"
              x2="15"
              y2="-10"
              stroke="#315947"
              strokeWidth={2.2}
              strokeLinecap="round"
            />
            <line
              x1="-7"
              y1="-14"
              x2="11"
              y2="-5"
              stroke="#528F73"
              strokeWidth={1.6}
              strokeLinecap="round"
            />
          </g>
        </g>
      );
  }
}
