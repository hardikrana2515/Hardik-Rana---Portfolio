"use client";

import { useEffect, useRef, useState } from "react";
import type { ExhibitionId } from "@/lib/exhibitions";
import {
  PROJECT_FLOW_SCENARIOS,
  type FlowScenarioDefinition,
} from "@/lib/flow-explorer";
import type { MotionMode } from "@/motion/policy";
import { IsometricTopologySvg } from "./IsometricTopologySvg";
import { SequenceLifelineView } from "./SequenceLifelineView";
import styles from "./EngineeringExplorer.module.css";

interface EngineeringExplorerProps {
  projectId: ExhibitionId;
  motionMode: MotionMode;
}

export function EngineeringExplorer({
  projectId,
  motionMode,
}: EngineeringExplorerProps) {
  const journey: FlowScenarioDefinition = PROJECT_FLOW_SCENARIOS[projectId][0];

  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [viewMode, setViewMode] = useState<"topology" | "sequence">("topology");
  const [inspectedNodeId, setInspectedNodeId] = useState<string | null>(null);
  const [showPayload, setShowPayload] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);

  const activeStep = journey.steps[stepIndex] ?? journey.steps[0];
  const isAtEnd = stepIndex >= journey.steps.length - 1;

  const inspectedNode =
    journey.nodes.find((n) => n.id === inspectedNodeId) ?? null;
  const originNode = journey.nodes.find((n) => n.id === activeStep.originId);
  const destNode = journey.nodes.find((n) => n.id === activeStep.destinationId);

  // Suspend playback when offscreen or tab hidden
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) {
          setIsPlaying(false);
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);

    const onVisibility = () => {
      if (document.hidden) setIsPlaying(false);
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // Close contextual popover on Escape
  useEffect(() => {
    if (!inspectedNodeId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setInspectedNodeId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [inspectedNodeId]);

  // Deterministic playback timer (auto-pauses at final stage)
  useEffect(() => {
    if (!isPlaying) return;
    const delayMs = motionMode === "reduced" ? 1200 : 2100;
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => {
        if (prev >= journey.steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIndex, journey.steps.length, motionMode]);

  const handlePlayPause = () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (isAtEnd) {
        setStepIndex(0);
      }
      setIsPlaying(true);
    }
  };

  const handlePrev = () => {
    setIsPlaying(false);
    setStepIndex((i) => Math.max(0, i - 1));
  };

  const handleNext = () => {
    setIsPlaying(false);
    setStepIndex((i) => Math.min(journey.steps.length - 1, i + 1));
  };

  const handleReplay = () => {
    setIsPlaying(false);
    setReplayNonce((n) => n + 1);
  };

  return (
    <div
      ref={rootRef}
      className={styles.explorerRoot}
      data-engineering-explorer={projectId}
      data-active-scenario={journey.code}
      data-active-step={stepIndex}
      data-playing={String(isPlaying)}
    >
      {/* A. Compact Header */}
      <div className={styles.headerRow}>
        <div>
          <p className={styles.simLabel}>Interactive Architecture Journey</p>
          <h3 className={styles.simTitle}>{journey.title}</h3>
        </div>

        <div
          className={styles.viewToggle}
          role="group"
          aria-label="Simulation view mode"
        >
          <button
            type="button"
            className={
              viewMode === "topology" ? styles.viewBtnActive : styles.viewBtn
            }
            aria-pressed={viewMode === "topology"}
            onClick={() => setViewMode("topology")}
          >
            Topology
          </button>
          <button
            type="button"
            className={
              viewMode === "sequence" ? styles.viewBtnActive : styles.viewBtn
            }
            aria-pressed={viewMode === "sequence"}
            onClick={() => setViewMode("sequence")}
          >
            Timeline
          </button>
        </div>
      </div>

      {/* B. Dominant Animated Topology Stage + Contextual Component Overlay */}
      <div className={styles.stageArea}>
        {viewMode === "topology" ? (
          <>
            <div className={styles.desktopOnly}>
              <IsometricTopologySvg
                scenario={journey}
                step={activeStep}
                replayNonce={replayNonce}
                motionMode={motionMode}
                inspectedNodeId={inspectedNodeId}
                onSelectNode={(id) => {
                  setShowPayload(false);
                  setInspectedNodeId((prev) => (prev === id ? null : id));
                }}
              />
            </div>

            <div className={styles.mobileOnly}>
              <div className={styles.mobileHopCard}>
                <div className={styles.mobileHopRoute}>
                  <span>{originNode?.label ?? activeStep.originId}</span>
                  <span aria-hidden="true">
                    {activeStep.direction === "forward" ? "→" : "←"}
                  </span>
                  <span className={styles.mobilePacket}>
                    {activeStep.snapshot.packetLabel}
                  </span>
                  <span aria-hidden="true">
                    {activeStep.direction === "forward" ? "→" : "←"}
                  </span>
                  <span>{destNode?.label ?? activeStep.destinationId}</span>
                </div>
                <p className={styles.mobileMeta}>
                  Stage {stepIndex + 1} of {journey.steps.length} ·{" "}
                  {activeStep.snapshot.statusBadge}
                </p>
              </div>
            </div>
          </>
        ) : (
          <SequenceLifelineView
            scenario={journey}
            activeStepIndex={stepIndex}
            onSelectStep={(idx) => {
              setIsPlaying(false);
              setStepIndex(idx);
            }}
          />
        )}

        {/* Contextual Component Inspector Overlay (never alters surrounding page height) */}
        {inspectedNode ? (
          <aside
            className={styles.popoverCard}
            role="dialog"
            aria-label={`${inspectedNode.label} details`}
            data-node-popover="true"
          >
            <div className={styles.popoverHeader}>
              <div>
                <p className={styles.popoverEyebrow}>
                  {inspectedNode.sublabel}
                </p>
                <h4 className={styles.popoverTitle}>{inspectedNode.label}</h4>
              </div>
              <button
                type="button"
                className={styles.popoverClose}
                onClick={() => setInspectedNodeId(null)}
                aria-label="Close component details"
              >
                Close
              </button>
            </div>

            <p className={styles.popoverBody}>
              {inspectedNode.roleDescription}
            </p>
            {inspectedNode.contextualNotes ? (
              <p className={styles.popoverNote}>
                {inspectedNode.contextualNotes}
              </p>
            ) : null}

            <div className={styles.popoverSection}>
              <p className={styles.popoverEyebrow}>
                Current Stage · {activeStep.title}
              </p>
              <p className={styles.popoverNote}>{activeStep.technicalDetail}</p>
              <p className={styles.popoverSource}>
                {activeStep.source.file} ({activeStep.source.fn}, L
                {activeStep.source.lines}) ·{" "}
                {activeStep.source.commit.slice(0, 7)}
              </p>
            </div>

            <div className={styles.popoverFooter}>
              <button
                type="button"
                className={styles.ctrlBtn}
                onClick={() => setShowPayload((v) => !v)}
              >
                {showPayload ? "Hide Payload" : "Synthetic Payload"}
              </button>
            </div>

            {showPayload ? (
              <pre className={styles.payloadPre}>
                {JSON.stringify(activeStep.snapshot.syntheticPayload, null, 2)}
              </pre>
            ) : null}
          </aside>
        ) : null}
      </div>

      {/* C. One Concise Current-Stage Explanation */}
      <div className={styles.explanationBar} aria-live="polite">
        <div className={styles.explanationTitleRow}>
          <span className={styles.stageBadge}>
            Stage {stepIndex + 1} / {journey.steps.length}
          </span>
          <span className={styles.stageTitle}>{activeStep.title}</span>
          <span className={styles.stageRoute}>
            {originNode?.label ?? activeStep.originId}{" "}
            {activeStep.direction === "forward" ? "→" : "←"}{" "}
            {destNode?.label ?? activeStep.destinationId}
          </span>
        </div>
        <p className={styles.explanationText}>{activeStep.plainSummary}</p>
      </div>

      {/* D. Compact Progress & Playback Controls */}
      <div className={styles.controlBar}>
        <div className={styles.btnGroup}>
          <button
            type="button"
            className={styles.ctrlBtn}
            onClick={handlePrev}
            disabled={stepIndex === 0}
          >
            Previous
          </button>
          <button
            type="button"
            className={styles.ctrlBtnPrimary}
            onClick={handlePlayPause}
          >
            {isPlaying ? "Pause" : isAtEnd ? "Restart" : "Play"}
          </button>
          <button
            type="button"
            className={styles.ctrlBtn}
            onClick={handleNext}
            disabled={isAtEnd}
          >
            Next
          </button>
          <button
            type="button"
            className={styles.ctrlBtn}
            onClick={handleReplay}
          >
            Replay Step
          </button>
        </div>

        <div
          className={styles.progressTrack}
          role="group"
          aria-label="Journey stages"
        >
          {journey.steps.map((st, idx) => {
            const isCurrent = idx === stepIndex;
            const isVisited = idx < stepIndex;
            return (
              <button
                key={st.id}
                type="button"
                className={
                  isCurrent
                    ? styles.progressDotActive
                    : isVisited
                      ? styles.progressDotVisited
                      : styles.progressDot
                }
                aria-label={`Stage ${idx + 1}: ${st.title}`}
                aria-current={isCurrent ? "step" : undefined}
                onClick={() => {
                  setIsPlaying(false);
                  setStepIndex(idx);
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
