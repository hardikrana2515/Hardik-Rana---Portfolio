"use client";

import { useEffect, useId, useRef } from "react";
import gsap from "gsap";
import type {
  FlowScenarioDefinition,
  FlowStepDefinition,
} from "@/lib/flow-explorer";
import type { MotionMode } from "@/motion/policy";
import { IsometricNodeArt } from "./IsometricNodeArt";
import styles from "./EngineeringExplorer.module.css";

interface IsometricTopologySvgProps {
  scenario: FlowScenarioDefinition;
  step: FlowStepDefinition;
  replayNonce: number;
  isPlaying: boolean;
  motionMode: MotionMode;
  inspectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
}

function getStageAccentColor(step: FlowStepDefinition): string {
  if (step.snapshot.errorEdgeIds?.length) return "#e49b8f";
  switch (step.snapshot.packetKind) {
    case "quota":
      return "#9dbac7";
    case "http-res":
      return "#9bb68b";
    case "ai":
      return "#d8bc87";
    default:
      return "#c7a66b";
  }
}

export function IsometricTopologySvg({
  scenario,
  step,
  replayNonce,
  isPlaying,
  motionMode,
  inspectedNodeId,
  onSelectNode,
}: IsometricTopologySvgProps) {
  const uid = useId().replace(/:/g, "");
  const glowFilterId = `${uid}-brass-glow`;
  const arrowId = `${uid}-arrow`;
  const arrowErrId = `${uid}-arrow-err`;
  const stageHaloId = `${uid}-stage-halo`;

  const svgRef = useRef<SVGSVGElement>(null);
  const packetGroupRef = useRef<SVGGElement>(null);
  const particle1Ref = useRef<SVGCircleElement>(null);
  const particle2Ref = useRef<SVGCircleElement>(null);
  const arrivalRingRef = useRef<SVGEllipseElement>(null);
  const packetTlRef = useRef<gsap.core.Timeline | null>(null);
  const streamTlRef = useRef<gsap.core.Timeline | null>(null);

  const { snapshot } = step;
  const stageAccent = getStageAccentColor(step);
  const processingNode = scenario.nodes.find(
    (n) => n.id === snapshot.processingNodeId
  );

  // Animate packet capsule cleanly along the conduit, stopping & docking before overlapping the node
  useEffect(() => {
    const svg = svgRef.current;
    const packetEl = packetGroupRef.current;
    const p1 = particle1Ref.current;
    const p2 = particle2Ref.current;
    const ringEl = arrivalRingRef.current;
    if (!svg || !packetEl) return;

    packetTlRef.current?.kill();
    streamTlRef.current?.kill();

    const activePath = svg.querySelector<SVGPathElement>(
      `path[data-edge-id="${step.edgeId}"]`
    );
    if (!activePath) return;

    const totalLen = activePath.getTotalLength();
    const isForward = step.direction === "forward";

    const placeAt = (el: SVGElement, ratio: number) => {
      const clamped = Math.max(0.06, Math.min(0.84, ratio));
      const dist = isForward ? clamped * totalLen : (1 - clamped) * totalLen;
      const pt = activePath.getPointAtLength(dist);
      el.setAttribute("transform", `translate(${pt.x}, ${pt.y})`);
    };

    if (motionMode === "reduced") {
      placeAt(packetEl, 0.5);
      gsap.set(packetEl, { opacity: 1, scale: 1 });
      if (p1) gsap.set(p1, { opacity: 0 });
      if (p2) gsap.set(p2, { opacity: 0 });
      return;
    }

    const highlightPath = svg.querySelector<SVGPathElement>(
      `path[data-edge-highlight="${step.edgeId}"]`
    );
    if (highlightPath) {
      const len = highlightPath.getTotalLength();
      gsap.fromTo(
        highlightPath,
        { strokeDasharray: len, strokeDashoffset: len },
        {
          strokeDashoffset: 0,
          duration: motionMode === "adaptive" ? 0.35 : 0.5,
          ease: "power2.out",
        }
      );
    }

    const dur = motionMode === "adaptive" ? 0.65 : 0.95;
    const proxy = { t: 0.08 };

    const tl = gsap.timeline();
    packetTlRef.current = tl;

    // Packet enters cleanly, glides to dock position (t=0.78), and settles without covering destination node
    placeAt(packetEl, 0.08);
    tl.fromTo(
      packetEl,
      { opacity: 0, scale: 0.85 },
      { opacity: 1, scale: 1, duration: 0.16, ease: "power2.out" },
      0
    ).to(
      proxy,
      {
        t: 0.78,
        duration: dur,
        ease: "power2.inOut",
        onUpdate: () => placeAt(packetEl, proxy.t),
      },
      0.04
    );

    // Continuous alive conduit micro-particles + arrival pulse so the active flow never feels frozen
    const streamTl = gsap.timeline({ repeat: -1 });
    streamTlRef.current = streamTl;

    if (p1 && p2) {
      const sProxy = { t1: 0, t2: 0 };
      streamTl
        .fromTo(p1, { opacity: 0 }, { opacity: 0.9, duration: 0.18 }, 0)
        .to(
          sProxy,
          {
            t1: 0.94,
            duration: 1.5,
            ease: "none",
            onUpdate: () => {
              const dist = isForward
                ? sProxy.t1 * totalLen
                : (1 - sProxy.t1) * totalLen;
              const pt = activePath.getPointAtLength(dist);
              p1.setAttribute("cx", String(pt.x));
              p1.setAttribute("cy", String(pt.y));
            },
          },
          0
        )
        .to(p1, { opacity: 0, duration: 0.2 }, 1.25)
        .fromTo(p2, { opacity: 0 }, { opacity: 0.75, duration: 0.18 }, 0.7)
        .to(
          sProxy,
          {
            t2: 0.94,
            duration: 1.5,
            ease: "none",
            onUpdate: () => {
              const dist = isForward
                ? sProxy.t2 * totalLen
                : (1 - sProxy.t2) * totalLen;
              const pt = activePath.getPointAtLength(dist);
              p2.setAttribute("cx", String(pt.x));
              p2.setAttribute("cy", String(pt.y));
            },
          },
          0.7
        )
        .to(p2, { opacity: 0, duration: 0.2 }, 1.95);
    }

    if (ringEl) {
      streamTl.fromTo(
        ringEl,
        { attr: { rx: 46, ry: 13 }, opacity: 0.85 },
        {
          attr: { rx: 64, ry: 19 },
          opacity: 0,
          duration: 1.6,
          ease: "power2.out",
        },
        0.2
      );
    }

    return () => {
      tl.kill();
      streamTl.kill();
    };
  }, [
    step.id,
    step.edgeId,
    step.direction,
    replayNonce,
    motionMode,
    isPlaying,
  ]);

  return (
    <div className={styles.svgFrame}>
      <svg
        ref={svgRef}
        viewBox="0 0 960 520"
        preserveAspectRatio="xMidYMid meet"
        className={styles.topologySvg}
        role="group"
        aria-label={`${scenario.title} — Step: ${step.title}`}
      >
        <defs>
          <filter
            id={glowFilterId}
            x="-35%"
            y="-35%"
            width="170%"
            height="170%"
          >
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id={stageHaloId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={stageAccent} stopOpacity="0.22" />
            <stop offset="100%" stopColor={stageAccent} stopOpacity="0" />
          </radialGradient>
          <marker
            id={arrowId}
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill={stageAccent} />
          </marker>
          <marker
            id={arrowErrId}
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e49b8f" />
          </marker>
        </defs>

        {/* Subtle Isometric Diamond Ground Plane */}
        <g opacity={0.22} aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => {
            const x = 40 + i * 80;
            return (
              <line
                key={`vg-${i}`}
                x1={x}
                y1={28}
                x2={x}
                y2={492}
                stroke="#272824"
                strokeWidth="0.6"
              />
            );
          })}
          {Array.from({ length: 7 }, (_, i) => {
            const y = 44 + i * 72;
            return (
              <line
                key={`hg-${i}`}
                x1={32}
                y1={y}
                x2={928}
                y2={y}
                stroke="#272824"
                strokeWidth="0.6"
              />
            );
          })}
        </g>

        {/* Ambient Studio Spotlight under Processing Node */}
        {processingNode ? (
          <ellipse
            cx={processingNode.x}
            cy={processingNode.y + 18}
            rx={115}
            ry={64}
            fill={`url(#${stageHaloId})`}
            aria-hidden="true"
          />
        ) : null}

        {/* Conduit Connections (Render error paths only when active) */}
        <g>
          {scenario.edges.map((edge) => {
            const isErr = Boolean(snapshot.errorEdgeIds?.includes(edge.id));
            if (edge.kind === "error" && !isErr) return null;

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
                  stroke={isErr ? "#6d3a34" : isActive ? "#3f4139" : "#242621"}
                  strokeWidth={isActive ? 2 : 1.2}
                  strokeDasharray={isConditional ? "5 5" : undefined}
                />
                {isActive || isErr ? (
                  <path
                    data-edge-highlight={edge.id}
                    d={edge.pathD}
                    fill="none"
                    stroke={isErr ? "#e49b8f" : stageAccent}
                    strokeWidth={2.2}
                    markerEnd={
                      isErr ? `url(#${arrowErrId})` : `url(#${arrowId})`
                    }
                  />
                ) : null}
              </g>
            );
          })}
        </g>

        {/* Isometric Hardware Nodes */}
        <g>
          {scenario.nodes.map((node) => {
            const isActive = snapshot.activeNodeIds.includes(node.id);
            const isProcessing = snapshot.processingNodeId === node.id;
            const isOrigin = step.originId === node.id && !isProcessing;
            const isInspected = inspectedNodeId === node.id;
            const liftY = isProcessing ? -5 : isActive ? -2 : 0;

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y + liftY})`}
                role="button"
                tabIndex={0}
                aria-label={`${node.label}: ${node.sublabel}`}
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
                      cy={38}
                      rx={50}
                      ry={14}
                      fill="none"
                      stroke={stageAccent}
                      strokeWidth={1.1}
                      opacity={0.7}
                    />
                    <ellipse
                      ref={arrivalRingRef}
                      cx={0}
                      cy={38}
                      rx={46}
                      ry={13}
                      fill="none"
                      stroke={stageAccent}
                      strokeWidth={1.2}
                      opacity={0}
                    />
                  </>
                ) : null}

                {isProcessing || isOrigin ? (
                  <g transform="translate(0, -56)" aria-hidden="true">
                    <rect
                      x={-34}
                      y={-10}
                      width={68}
                      height={16}
                      rx={2}
                      fill="#111211"
                      stroke={isProcessing ? stageAccent : "#5e6158"}
                      strokeWidth={0.9}
                    />
                    <text
                      x={0}
                      y={1}
                      textAnchor="middle"
                      fill={isProcessing ? stageAccent : "#b9b5aa"}
                      fontSize="7.5"
                      fontFamily="var(--font-mono)"
                      letterSpacing="0.08em"
                    >
                      {isProcessing ? "ACTIVE" : "FROM"}
                    </text>
                  </g>
                ) : null}

                <IsometricNodeArt
                  family={node.family}
                  isActive={isActive}
                  isProcessing={isProcessing}
                  accentColor={stageAccent}
                />

                <text
                  x={0}
                  y={58}
                  textAnchor="middle"
                  fill={
                    isProcessing ? "#e6e0d4" : isActive ? "#c8c4b8" : "#8b8e83"
                  }
                  fontSize="12"
                  fontFamily="var(--font-sans)"
                  fontWeight={isProcessing ? 600 : 500}
                >
                  {node.label}
                </text>
                <text
                  x={0}
                  y={73}
                  textAnchor="middle"
                  fill={isProcessing ? stageAccent : "#76796f"}
                  fontSize="9.5"
                  fontFamily="var(--font-mono)"
                >
                  {node.sublabel}
                </text>
              </g>
            );
          })}
        </g>

        {/* Flowing Conduit Micro-Particles */}
        <circle
          ref={particle1Ref}
          r={2.8}
          fill={stageAccent}
          filter={`url(#${glowFilterId})`}
          opacity={0}
          aria-hidden="true"
        />
        <circle
          ref={particle2Ref}
          r={2.2}
          fill="#e6e0d4"
          opacity={0}
          aria-hidden="true"
        />

        {/* Animated Data Packet Capsule */}
        <g
          ref={packetGroupRef}
          filter={`url(#${glowFilterId})`}
          data-flow-packet="true"
          aria-hidden="true"
        >
          <rect
            x={-54}
            y={-13}
            width={108}
            height={26}
            rx={3}
            fill="#111211"
            stroke={stageAccent}
            strokeWidth={1.4}
          />
          <circle cx={-42} cy={0} r={3} fill={stageAccent} />
          <text
            x={5}
            y={4}
            textAnchor="middle"
            fill="#e6e0d4"
            fontSize="9.5"
            fontFamily="var(--font-mono)"
            fontWeight={500}
          >
            {snapshot.packetLabel}
          </text>
        </g>
      </svg>
    </div>
  );
}
