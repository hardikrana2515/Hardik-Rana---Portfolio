"use client";

import { useCallback, useState } from "react";
import { HeroSection } from "@/components/hero/HeroSection";
import type { HeroMotionStateReport } from "@/components/hero/HeroMotionController";
import type { MotionMode } from "@/motion/policy";
import styles from "@/app/prototype/hero/page.module.css";

export function HeroPrototypeHarness() {
  const [forcedMode, setForcedMode] = useState<MotionMode | "auto">("auto");
  const [replayTrigger, setReplayTrigger] = useState(0);
  const [scrubProgress, setScrubProgress] = useState<number | null>(null);
  const [motionState, setMotionState] = useState<HeroMotionStateReport | null>(
    null
  );

  const handleReplay = useCallback(() => {
    setScrubProgress(null);
    setReplayTrigger((n) => n + 1);
  }, []);

  const handleModeChange = useCallback((mode: MotionMode | "auto") => {
    setScrubProgress(null);
    setForcedMode(mode);
    setReplayTrigger((n) => n + 1);
  }, []);

  const handleScrub = useCallback((value: number) => {
    setScrubProgress(value);
  }, []);

  const handleClearSession = useCallback(() => {
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem("hr-portfolio-hero-intro-seen");
    }
    setScrubProgress(null);
    setReplayTrigger((n) => n + 1);
  }, []);

  return (
    <div className={styles.pageWrap}>
      <HeroSection
        forcedMode={forcedMode}
        replayTrigger={replayTrigger}
        scrubProgress={scrubProgress}
        onMotionStateChange={setMotionState}
      />

      {/* Below-the-fold prototype inspection bar (excluded from above-the-fold hero composition) */}
      <section
        className={styles.inspectorSection}
        aria-label="PRT-A Hero Prototype Controls"
      >
        <div className={styles.inspectorInner}>
          <div className={styles.inspectorMeta}>
            <span className={styles.inspectorTag}>
              PRT-A PROTOTYPE CONTROLS
            </span>
            <span
              className={styles.inspectorReadout}
              data-motion-readout="true"
            >
              mode: {motionState?.mode ?? "auto"} · layout:{" "}
              {motionState?.layout ?? "—"} · phase:{" "}
              {motionState?.phase ?? "idle"} · progress:{" "}
              {motionState ? `${Math.round(motionState.progress * 100)}%` : "—"}
            </span>
          </div>

          <div className={styles.inspectorActions}>
            <button
              type="button"
              className={styles.controlButton}
              onClick={handleReplay}
            >
              Replay Intro
            </button>
            <button
              type="button"
              className={styles.controlButton}
              onClick={handleClearSession}
            >
              Reset Session Flag
            </button>

            <div
              className={styles.modeGroup}
              role="group"
              aria-label="Motion mode"
            >
              {(["auto", "full", "adaptive", "reduced"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  className={
                    forcedMode === m
                      ? styles.modeButtonActive
                      : styles.modeButton
                  }
                  onClick={() => handleModeChange(m)}
                >
                  {m}
                </button>
              ))}
            </div>

            <label className={styles.scrubberLabel}>
              <span>Scrub</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={scrubProgress ?? motionState?.progress ?? 1}
                onChange={(e) => handleScrub(Number(e.target.value))}
                aria-label="Scrub hero timeline progress"
              />
            </label>
          </div>
        </div>
      </section>

      {/* Minimal anchor landmarks for hero navigation/action verification */}
      <div
        className={styles.anchorLandmarks}
        aria-label="Prototype anchor landmarks"
      >
        <div id="work" className={styles.landmarkItem}>
          <span>#work</span>
          <span>Selected Exhibitions Target (PRT-B/PRT-C)</span>
        </div>
        <div id="capabilities" className={styles.landmarkItem}>
          <span>#capabilities</span>
          <span>Capabilities &amp; Experience Target (PRT-D)</span>
        </div>
        <div id="about" className={styles.landmarkItem}>
          <span>#about</span>
          <span>About Target (PRT-D)</span>
        </div>
        <div id="contact" className={styles.landmarkItem}>
          <span>#contact</span>
          <span>Contact Target (PRT-D)</span>
        </div>
      </div>
    </div>
  );
}
