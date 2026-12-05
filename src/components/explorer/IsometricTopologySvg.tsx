"use client";

import { useId, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import type {
  FlowScenarioDefinition,
  FlowStepDefinition,
  PacketObjectKind,
} from "@/lib/flow-explorer";
import type { MotionMode } from "@/motion/policy";
import { getFamilyAccentColor, IsometricNodeArt } from "./IsometricNodeArt";
import styles from "./EngineeringExplorer.module.css";

interface IsometricTopologySvgProps {
  scenario: FlowScenarioDefinition;
  step: FlowStepDefinition;
  replayNonce: number;
  motionMode: MotionMode;
  inspectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
}

function getPacketAccentColor(step: FlowStepDefinition): string {
  switch (step.snapshot.packetObjectKind) {
    case "response":
    case "record":
    case "publication":
      return "#75B99A"; // Jade Green
    case "token":
      return "#C77C70"; // Terracotta
    case "ai-response":
      return "#8D80B5"; // Muted Lavender
    case "encrypted":
    case "image":
    case "signal":
      return "#70B6BE"; // Mineral Cyan
    case "message":
    case "ack":
      return "#789FCB"; // Steel Blue
    default:
      return "#D4AD68"; // Warm Amber
  }
}

function PacketObjectGlyph({
  kind,
  accent,
}: {
  kind: PacketObjectKind;
  accent: string;
}) {
  switch (kind) {
    case "encrypted":
      return (
        <g transform="translate(-44, 0)">
          <rect
            x="-6"
            y="-4"
            width="12"
            height="9"
            rx="2"
            fill="none"
            stroke={accent}
            strokeWidth="1.4"
          />
          <path
            d="M -3,-4 L -3,-7 A 3,3 0 0,1 3,-7 L 3,-4"
            fill="none"
            stroke={accent}
            strokeWidth="1.3"
          />
        </g>
      );
    case "message":
    case "ack":
      return (
        <g transform="translate(-44, 0)">
          <path
            d="M -6,-5 L 6,-5 Q 8,-5 8,-3 L 8,3 Q 8,5 6,5 L -1,5 L -5,8 L -4,5 L -6,5 Q -8,5 -8,3 L -8,-3 Q -8,-5 -6,-5 Z"
            fill="none"
            stroke={accent}
            strokeWidth="1.3"
          />
        </g>
      );
    case "image":
      return (
        <g transform="translate(-44, 0)">
          <rect
            x="-7"
            y="-5"
            width="14"
            height="10"
            rx="2"
            fill="none"
            stroke={accent}
            strokeWidth="1.3"
          />
          <polyline
            points="-5,3 -1,-1 2,2 4,0 6,3"
            fill="none"
            stroke={accent}
            strokeWidth="1.2"
          />
        </g>
      );
    case "document":
    case "publication":
      return (
        <g transform="translate(-44, 0)">
          <path
            d="M -5,-6 L 2,-6 L 6,-2 L 6,6 L -5,6 Z"
            fill="none"
            stroke={accent}
            strokeWidth="1.3"
          />
          <line
            x1="-2"
            y1="0"
            x2="3"
            y2="0"
            stroke={accent}
            strokeWidth="1.1"
          />
          <line
            x1="-2"
            y1="3"
            x2="3"
            y2="3"
            stroke={accent}
            strokeWidth="1.1"
          />
        </g>
      );
    case "token":
      return (
        <g transform="translate(-44, 0)">
          <circle
            cx="0"
            cy="0"
            r="5.5"
            fill="none"
            stroke={accent}
            strokeWidth="1.4"
          />
          <circle cx="0" cy="0" r="2" fill={accent} />
        </g>
      );
    default:
      return <circle cx={-44} cy={0} r={3.5} fill={accent} />;
  }
}

export function IsometricTopologySvg({
  scenario,
  step,
  replayNonce,
  motionMode,
  inspectedNodeId,
  onSelectNode,
}: IsometricTopologySvgProps) {
  const uid = useId().replace(/:/g, "");
  const glowFilterId = `${uid}-glow`;
  const arrowId = `${uid}-arrow`;
  const arrowRevId = `${uid}-arrow-rev`;
  const haloId = `${uid}-halo`;

  const svgRef = useRef<SVGSVGElement>(null);
  const packetGroupRef = useRef<SVGGElement>(null);
  const packetDirArrowRef = useRef<SVGPathElement>(null);
  const arrivalRingRef = useRef<SVGEllipseElement>(null);

  const { snapshot } = step;
  const stageAccent = getPacketAccentColor(step);
  const processingNode = scenario.nodes.find(
    (n) => n.id === snapshot.processingNodeId
  );
  const processingAccent = processingNode
    ? getFamilyAccentColor(processingNode.family)
    : stageAccent;

  // Synchronous pre-paint GSAP choreography (eliminates start flicker)
  // Prepare -> Depart -> Traverse with direction arrow -> Arrive -> Component Process
  useLayoutEffect(() => {
    const svg = svgRef.current;
    const packetEl = packetGroupRef.current;
    const dirArrowEl = packetDirArrowRef.current;
    const ringEl = arrivalRingRef.current;
    if (!svg || !packetEl) return;

    const activePath = svg.querySelector<SVGPathElement>(
      `path[data-edge-id="${step.edgeId}"]`
    );
    if (!activePath) return;

    const totalLen = activePath.getTotalLength();
    const isForward = step.direction === "forward";

    const placeAt = (el: SVGElement, ratio: number) => {
      const clamped = Math.max(0.08, Math.min(0.8, ratio));
      const dist = isForward ? clamped * totalLen : (1 - clamped) * totalLen;
      const pt = activePath.getPointAtLength(dist);
      el.setAttribute("transform", `translate(${pt.x}, ${pt.y})`);

      if (dirArrowEl) {
        const delta = isForward ? 2 : -2;
        const ahead = activePath.getPointAtLength(
          Math.max(0, Math.min(totalLen, dist + delta))
        );
        const angle =
          (Math.atan2(ahead.y - pt.y, ahead.x - pt.x) * 180) / Math.PI;
        dirArrowEl.setAttribute(
          "transform",
          `translate(48, 0) rotate(${angle})`
        );
      }
    };

    const ctx = gsap.context(() => {
      if (motionMode === "reduced") {
        placeAt(packetEl, 0.5);
        gsap.set(packetEl, { opacity: 1, scale: 1 });
        return;
      }

      const tl = gsap.timeline();

      // 1. Edge draw-on reveal (slower, readable pace)
      const highlightPath = svg.querySelector<SVGPathElement>(
        `path[data-edge-highlight="${step.edgeId}"]`
      );
      if (highlightPath) {
        const len = highlightPath.getTotalLength();
        gsap.set(highlightPath, {
          strokeDasharray: len,
          strokeDashoffset: len,
        });
        tl.to(
          highlightPath,
          {
            strokeDashoffset: 0,
            duration: motionMode === "adaptive" ? 0.55 : 0.85,
            ease: "power2.out",
          },
          0
        );
      }

      // 2. Packet preparation + smooth slow traversal along path
      const travelDur = motionMode === "adaptive" ? 0.8 : 1.25;
      const proxy = { t: 0.08 };
      placeAt(packetEl, 0.08);

      tl.fromTo(
        packetEl,
        { opacity: 0, scale: 0.86 },
        { opacity: 1, scale: 1, duration: 0.24, ease: "power2.out" },
        0
      ).to(
        proxy,
        {
          t: 0.76,
          duration: travelDur,
          ease: "power1.inOut",
          onUpdate: () => placeAt(packetEl, proxy.t),
        },
        0.14
      );

      // 3. Arrival pulse ring + component-specific infrastructure processing
      const arriveAt = 0.14 + travelDur;
      if (ringEl) {
        tl.fromTo(
          ringEl,
          { attr: { rx: 46, ry: 16 }, opacity: 0.9 },
          {
            attr: { rx: 74, ry: 26 },
            opacity: 0,
            duration: 0.85,
            ease: "power2.out",
          },
          arriveAt
        );
      }

      const destGroup = svg.querySelector<SVGGElement>(
        `g[data-node-id="${snapshot.processingNodeId}"]`
      );
      if (destGroup) {
        const layers = destGroup.querySelectorAll<SVGElement>(
          '[data-node-part^="layer-"]'
        );
        const core = destGroup.querySelector<SVGElement>(
          '[data-node-part="core"]'
        );
        const screen = destGroup.querySelector<SVGElement>(
          '[data-node-part="screen"]'
        );
        const led = destGroup.querySelector<SVGElement>(
          '[data-node-part="led"]'
        );

        if (layers.length > 0) {
          tl.fromTo(
            layers,
            { y: 0 },
            {
              y: -4,
              duration: 0.24,
              stagger: 0.08,
              yoyo: true,
              repeat: 1,
              ease: "power2.out",
            },
            arriveAt
          );
        }

        if (core) {
          tl.fromTo(
            core,
            { scale: 1, transformOrigin: "center center" },
            {
              scale: 1.08,
              duration: 0.28,
              yoyo: true,
              repeat: 1,
              ease: "power2.out",
            },
            arriveAt
          );
        }

        if (screen) {
          tl.fromTo(
            screen,
            { opacity: 0.72 },
            { opacity: 1, duration: 0.35, ease: "power2.out" },
            arriveAt
          );
        }

        if (led) {
          tl.fromTo(
            led,
            { scale: 1, transformOrigin: "center center" },
            {
              scale: 1.35,
              duration: 0.24,
              yoyo: true,
              repeat: 1,
              ease: "power2.out",
            },
            arriveAt
          );
        }
      }
    }, svgRef);

    return () => {
      ctx.revert();
    };
  }, [
    step.id,
    step.edgeId,
    step.direction,
    snapshot.processingNodeId,
    replayNonce,
    motionMode,
  ]);

  return (
    <div className={styles.svgFrame}>
      <svg
        ref={svgRef}
        viewBox="0 0 900 420"
        preserveAspectRatio="xMidYMid meet"
        className={styles.topologySvg}
        role="group"
        aria-label={`${scenario.title} — ${step.title}`}
      >
        <defs>
          <filter
            id={glowFilterId}
            x="-30%"
            y="-30%"
            width="160%"
            height="160%"
          >
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id={haloId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={processingAccent} stopOpacity="0.24" />
            <stop offset="100%" stopColor={processingAccent} stopOpacity="0" />
          </radialGradient>
          <marker
            id={arrowId}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto"
          >
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={stageAccent} />
          </marker>
          <marker
            id={arrowRevId}
            viewBox="0 0 10 10"
            refX="2"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto"
          >
            <path d="M 10 1.5 L 1 5 L 10 8.5 z" fill={stageAccent} />
          </marker>
        </defs>

        {/* Restrained Spatial Reference Grid */}
        <g opacity={0.18} aria-hidden="true">
          {Array.from({ length: 11 }, (_, i) => {
            const x = 50 + i * 80;
            return (
              <line
                key={`vg-${i}`}
                x1={x}
                y1={20}
                x2={x}
                y2={400}
                stroke="#3A3D36"
                strokeWidth="0.65"
              />
            );
          })}
          {Array.from({ length: 6 }, (_, i) => {
            const y = 36 + i * 70;
            return (
              <line
                key={`hg-${i}`}
                x1={30}
                y1={y}
                x2={870}
                y2={y}
                stroke="#3A3D36"
                strokeWidth="0.65"
              />
            );
          })}
        </g>

        {/* Ambient Spotlight under Active Processing Component */}
        {processingNode ? (
          <ellipse
            cx={processingNode.x}
            cy={processingNode.y + 18}
            rx={125}
            ry={68}
            fill={`url(#${haloId})`}
            aria-hidden="true"
          />
        ) : null}

        {/* Conduit Connections */}
        <g>
          {scenario.edges.map((edge) => {
            const isActive =
              edge.id === step.edgeId ||
              snapshot.activeEdgeIds.includes(edge.id);
            const isConditional = edge.kind === "conditional";

            return (
              <g key={edge.id}>
                <path
                  data-edge-id={edge.id}
                  d={edge.pathD}
                  fill="none"
                  stroke={isActive ? "#4A4D44" : "#282A25"}
                  strokeWidth={isActive ? 2.4 : 1.4}
                  strokeDasharray={isConditional ? "5 5" : undefined}
                  strokeLinecap="round"
                />
                {isActive ? (
                  <path
                    data-edge-highlight={edge.id}
                    d={edge.pathD}
                    fill="none"
                    stroke={stageAccent}
                    strokeWidth={2.6}
                    strokeLinecap="round"
                    markerEnd={
                      edge.id === step.edgeId && step.direction === "forward"
                        ? `url(#${arrowId})`
                        : undefined
                    }
                    markerStart={
                      edge.id === step.edgeId && step.direction === "reverse"
                        ? `url(#${arrowRevId})`
                        : undefined
                    }
                  />
                ) : null}
              </g>
            );
          })}
        </g>

        {/* Chromatic Rounded Isometric Nodes */}
        <g>
          {scenario.nodes.map((node) => {
            const isActive = snapshot.activeNodeIds.includes(node.id);
            const isProcessing = snapshot.processingNodeId === node.id;
            const isOrigin = step.originId === node.id && !isProcessing;
            const isInspected = inspectedNodeId === node.id;
            const nodeAccent = getFamilyAccentColor(node.family);
            const liftY = isProcessing ? -5 : isActive ? -2 : 0;

            return (
              <g
                key={node.id}
                data-node-id={node.id}
                transform={`translate(${node.x}, ${node.y + liftY})`}
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${node.label}: ${node.sublabel}`}
                aria-pressed={isInspected}
                className={styles.svgNodeBtn}
                onClick={() => onSelectNode(node.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectNode(node.id);
                  }
                }}
              >
                {isProcessing ? (
                  <>
                    <ellipse
                      cx={0}
                      cy={36}
                      rx={54}
                      ry={17}
                      fill="none"
                      stroke={nodeAccent}
                      strokeWidth={1.3}
                      opacity={0.75}
                    />
                    <ellipse
                      ref={arrivalRingRef}
                      cx={0}
                      cy={36}
                      rx={46}
                      ry={16}
                      fill="none"
                      stroke={nodeAccent}
                      strokeWidth={1.5}
                      opacity={0}
                    />
                  </>
                ) : null}

                {isProcessing || isOrigin ? (
                  <g transform="translate(0, -58)" aria-hidden="true">
                    <rect
                      x={-36}
                      y={-10}
                      width={72}
                      height={17}
                      rx={8.5}
                      fill="#141614"
                      stroke={isProcessing ? nodeAccent : "#6E7268"}
                      strokeWidth={1}
                    />
                    <text
                      x={0}
                      y={1.5}
                      textAnchor="middle"
                      fill={isProcessing ? nodeAccent : "#CFCBC0"}
                      fontSize="8"
                      fontFamily="var(--font-mono)"
                      letterSpacing="0.08em"
                    >
                      {isProcessing ? "ACTIVE" : "SOURCE"}
                    </text>
                  </g>
                ) : null}

                <IsometricNodeArt
                  family={node.family}
                  isActive={isActive}
                  isProcessing={isProcessing}
                />

                <text
                  x={0}
                  y={58}
                  textAnchor="middle"
                  fill={
                    isProcessing ? "#F2EDE3" : isActive ? "#DBD6CA" : "#A6A296"
                  }
                  fontSize="12.5"
                  fontFamily="var(--font-sans)"
                  fontWeight={isProcessing ? 600 : 500}
                >
                  {node.label}
                </text>
                <text
                  x={0}
                  y={73}
                  textAnchor="middle"
                  fill={isProcessing ? nodeAccent : "#7E8176"}
                  fontSize="9.5"
                  fontFamily="var(--font-mono)"
                >
                  {node.sublabel}
                </text>
              </g>
            );
          })}
        </g>

        {/* Animated Data Object Capsule */}
        <g
          ref={packetGroupRef}
          filter={`url(#${glowFilterId})`}
          data-flow-packet="true"
          aria-hidden="true"
        >
          <rect
            x={-58}
            y={-14}
            width={116}
            height={28}
            rx={14}
            fill="#121412"
            stroke={stageAccent}
            strokeWidth={1.6}
          />
          <PacketObjectGlyph
            kind={snapshot.packetObjectKind}
            accent={stageAccent}
          />
          <text
            x={4}
            y={4}
            textAnchor="middle"
            fill="#F2EDE3"
            fontSize="9.5"
            fontFamily="var(--font-mono)"
            fontWeight={500}
          >
            {snapshot.packetLabel}
          </text>
          {/* Tangent-aligned directional arrow moving with the packet */}
          <path
            ref={packetDirArrowRef}
            d="M -4,-4.5 L 5,0 L -4,4.5 z"
            fill={stageAccent}
            transform="translate(48, 0)"
          />
        </g>
      </svg>
    </div>
  );
}
