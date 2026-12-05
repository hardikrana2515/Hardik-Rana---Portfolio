"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  const scenarios = PROJECT_FLOW_SCENARIOS[projectId];
  const primaryScenarios = useMemo(
    () => scenarios.filter((s) => s.tier === "primary"),
    [scenarios]
  );
  const advancedScenarios = useMemo(
    () => scenarios.filter((s) => s.tier === "advanced"),
    [scenarios]
  );

  const [scenarioId, setScenarioId] = useState(scenarios[0].id);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [viewMode, setViewMode] = useState<"topology" | "sequence">("topology");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showPayload, setShowPayload] = useState(false);
  const [inspectedNodeId, setInspectedNodeId] = useState<string | null>(null);
  const [replayNonce, setReplayNonce] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);

  const activeScenario: FlowScenarioDefinition =
    scenarios.find((s) => s.id === scenarioId) ?? scenarios[0];
  const activeStep = activeScenario.steps[stepIndex] ?? activeScenario.steps[0];

  const inspectedNode =
    activeScenario.nodes.find((n) => n.id === inspectedNodeId) ?? null;
  const originNode = activeScenario.nodes.find(
    (n) => n.id === activeStep.originId
  );
  const destNode = activeScenario.nodes.find(
    (n) => n.id === activeStep.destinationId
  );

  // Suspend playback when offscreen or document hidden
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

  // Authoritative playback timer (auto-pauses at final step)
  useEffect(() => {
    if (!isPlaying) return;
    const delayMs = motionMode === "reduced" ? 1100 : 1850;
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => {
        if (prev >= activeScenario.steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIndex, activeScenario.steps.length, motionMode]);

  const selectScenario = useCallback((nextId: string) => {
    setIsPlaying(false);
    setScenarioId(nextId);
    setStepIndex(0);
    setInspectedNodeId(null);
    setReplayNonce((n) => n + 1);
  }, []);

  const handlePlayPause = () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (stepIndex >= activeScenario.steps.length - 1) {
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
    setStepIndex((i) => Math.min(activeScenario.steps.length - 1, i + 1));
  };

  const handleReplay = () => {
    setIsPlaying(false);
    setReplayNonce((n) => n + 1);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setStepIndex(0);
    setInspectedNodeId(null);
    setReplayNonce((n) => n + 1);
  };

  const { ledger, contextBudget } = activeStep.snapshot;

  return (
    <div
      ref={rootRef}
      className={styles.explorerRoot}
      data-engineering-explorer={projectId}
      data-active-scenario={activeScenario.code}
      data-active-step={stepIndex}
      data-playing={String(isPlaying)}
    >
      {/* Header + View Switcher */}
      <div className={styles.headerRow}>
        <div>
          <p className={styles.simLabel}>
            Local Architecture Simulation · Synthetic Payloads Only
          </p>
          <h3 className={styles.simTitle}>
            {activeScenario.code} — {activeScenario.title}
          </h3>
          <p className={styles.simSub}>{activeScenario.subtitle}</p>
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
            Sequence
          </button>
        </div>
      </div>

      {/* Primary Scenarios + Advanced Drawer Toggle */}
      <div className={styles.scenarioBar}>
        <div
          className={styles.scenarioTabs}
          role="tablist"
          aria-label={`${projectId} primary engineering scenarios`}
        >
          {primaryScenarios.map((sc) => (
            <button
              key={sc.id}
              type="button"
              role="tab"
              aria-selected={sc.id === activeScenario.id}
              className={
                sc.id === activeScenario.id
                  ? styles.scenarioBtnActive
                  : styles.scenarioBtn
              }
              onClick={() => selectScenario(sc.id)}
            >
              {sc.code} · {sc.title}
            </button>
          ))}
        </div>

        {advancedScenarios.length > 0 ? (
          <button
            type="button"
            className={styles.advancedToggle}
            aria-expanded={showAdvanced}
            onClick={() => setShowAdvanced((v) => !v)}
          >
            {showAdvanced
              ? "Hide Advanced"
              : `Advanced (${advancedScenarios.length})`}
          </button>
        ) : null}
      </div>

      {showAdvanced ? (
        <div
          className={styles.advancedDrawer}
          role="tablist"
          aria-label={`${projectId} advanced engineering scenarios`}
        >
          {advancedScenarios.map((sc) => (
            <button
              key={sc.id}
              type="button"
              role="tab"
              aria-selected={sc.id === activeScenario.id}
              className={
                sc.id === activeScenario.id
                  ? styles.scenarioBtnActive
                  : styles.scenarioBtn
              }
              onClick={() => selectScenario(sc.id)}
            >
              {sc.code} · {sc.title}
            </button>
          ))}
        </div>
      ) : null}

      {activeScenario.caveatBadge ? (
        <p className={styles.caveatBanner}>{activeScenario.caveatBadge}</p>
      ) : null}

      {/* Visualization Stage */}
      <div className={styles.stageArea}>
        {viewMode === "topology" ? (
          <>
            <div className={styles.desktopOnly}>
              <IsometricTopologySvg
                scenario={activeScenario}
                step={activeStep}
                replayNonce={replayNonce}
                isPlaying={isPlaying}
                motionMode={motionMode}
                inspectedNodeId={inspectedNodeId}
                onSelectNode={(id) =>
                  setInspectedNodeId((prev) => (prev === id ? null : id))
                }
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
                <p className={styles.metaLine}>
                  Status: {activeStep.snapshot.statusBadge}
                </p>
              </div>
            </div>
          </>
        ) : (
          <SequenceLifelineView
            scenario={activeScenario}
            activeStepIndex={stepIndex}
            onSelectStep={(idx) => {
              setIsPlaying(false);
              setStepIndex(idx);
            }}
          />
        )}

        {/* 1-Sentence Plain-English Step Explainer right on the stage */}
        <div className={styles.stepExplainerBar} aria-live="polite">
          <div className={styles.stepExplainerMeta}>
            <span className={styles.stepExplainerBadge}>
              Step {stepIndex + 1} / {activeScenario.steps.length}
            </span>
            <span className={styles.stepExplainerRoute}>
              {originNode?.label ?? activeStep.originId}{" "}
              {activeStep.direction === "forward" ? "→" : "←"}{" "}
              {destNode?.label ?? activeStep.destinationId}
            </span>
          </div>
          <p className={styles.stepExplainerText}>
            {activeStep.plainSummary ?? activeStep.summary}
          </p>
        </div>
      </div>

      {/* Authoritative Playback Controls */}
      <div className={styles.controlBar}>
        <div className={styles.btnGroup}>
          <button
            type="button"
            className={styles.ctrlBtn}
            onClick={handlePrev}
            disabled={stepIndex === 0}
          >
            Prev
          </button>
          <button
            type="button"
            className={styles.ctrlBtnPrimary}
            onClick={handlePlayPause}
          >
            {isPlaying ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            className={styles.ctrlBtn}
            onClick={handleNext}
            disabled={stepIndex >= activeScenario.steps.length - 1}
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
          <button
            type="button"
            className={styles.ctrlBtn}
            onClick={handleReset}
          >
            Reset
          </button>
        </div>

        <span className={styles.stepCounter} aria-live="polite">
          Step {stepIndex + 1} / {activeScenario.steps.length} ·{" "}
          {activeStep.snapshot.statusBadge}
        </span>
      </div>

      {/* N-02 Token Ledger / N-03 Context Budget Meters */}
      {ledger ? (
        <div className={styles.ledgerBox} data-ledger-panel="true">
          <p className={styles.inspectorHeading}>
            Synthetic Token Quota Ledger ({ledger.status})
          </p>
          <div className={styles.ledgerBarTrack} aria-hidden="true">
            <div
              style={{
                width: `${(ledger.dailyUsed / ledger.dailyLimit) * 100}%`,
                backgroundColor: "#c7a66b",
              }}
            />
            <div
              style={{
                width: `${(ledger.dailyReserved / ledger.dailyLimit) * 100}%`,
                backgroundColor: "#9dbac7",
              }}
            />
          </div>
          <p className={styles.metaLine}>
            Daily Used: {ledger.dailyUsed.toLocaleString()} · Reserved:{" "}
            {ledger.dailyReserved.toLocaleString()} · Remaining:{" "}
            {ledger.dailyRemaining.toLocaleString()} /{" "}
            {ledger.dailyLimit.toLocaleString()} (Monthly Used:{" "}
            {ledger.monthlyUsed.toLocaleString()} /{" "}
            {ledger.monthlyLimit.toLocaleString()})
          </p>
        </div>
      ) : null}

      {contextBudget ? (
        <div className={styles.ledgerBox} data-context-panel="true">
          <p className={styles.inspectorHeading}>
            Context Budget Allocation (Max {contextBudget.maxBudget} Tokens)
          </p>
          <p className={styles.metaLine}>
            Summary: {contextBudget.summaryTokens} · History:{" "}
            {contextBudget.historyTokens} · User: {contextBudget.userTokens} ·
            Output Reserve: {contextBudget.outputReserve} · Safety Margin:{" "}
            {contextBudget.safetyMargin} (Trigger:{" "}
            {contextBudget.summaryThreshold},{" "}
            {contextBudget.summarized ? "Summarized" : "Active"})
          </p>
        </div>
      ) : null}

      {/* Contextual Narration + Source Evidence + Node/Payload Inspector */}
      <div className={styles.inspectorGrid}>
        <div className={styles.inspectorCard}>
          <p className={styles.inspectorHeading}>
            {activeStep.title} · {activeStep.stateBefore} →{" "}
            {activeStep.stateAfter}
          </p>
          <p className={styles.metaLine}>{activeStep.summary}</p>
          {activeStep.errorBehavior ? (
            <p className={styles.metaLine}>
              Error Branch: {activeStep.errorBehavior}
            </p>
          ) : null}
          <p className={styles.metaLine}>
            Source: {activeStep.source.repo} @{" "}
            {activeStep.source.commit.slice(0, 8)} · {activeStep.source.file} (
            {activeStep.source.fn}, L{activeStep.source.lines})
          </p>
        </div>

        <div className={styles.inspectorCard}>
          <div className={styles.inspectorCardHeader}>
            <p className={styles.inspectorHeading}>
              {inspectedNode
                ? `Component: ${inspectedNode.label}`
                : "Packet & Node Inspector"}
            </p>
            <button
              type="button"
              className={styles.ctrlBtn}
              onClick={() => setShowPayload((v) => !v)}
            >
              {showPayload ? "Hide Payload" : "Inspect Synthetic Payload"}
            </button>
          </div>
          <p className={styles.metaLine}>
            {inspectedNode
              ? inspectedNode.roleDescription
              : "Click any node above to inspect its role, or inspect the synthetic packet."}
          </p>

          {showPayload ? (
            <pre className={styles.payloadPre}>
              {JSON.stringify(activeStep.snapshot.syntheticPayload, null, 2)}
            </pre>
          ) : null}
        </div>
      </div>
    </div>
  );
}
