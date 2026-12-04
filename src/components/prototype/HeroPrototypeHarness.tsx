"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChapterProgressRail } from "@/components/environment/ChapterProgressRail";
import { EnvironmentControls } from "@/components/environment/EnvironmentControls";
import { ReactiveEnvironment } from "@/components/environment/ReactiveEnvironment";
import { NuvoraExhibition } from "@/components/exhibitions/NuvoraExhibition";
import { TalkyyExhibition } from "@/components/exhibitions/TalkyyExhibition";
import { WordloomExhibition } from "@/components/exhibitions/WordloomExhibition";
import { HeroSection } from "@/components/hero/HeroSection";
import type { HeroMotionStateReport } from "@/components/hero/HeroMotionController";
import { MATERIAL_PRESETS } from "@/motion/environment/material-presets";
import type {
  EnvironmentTelemetry,
  EnvironmentTreatmentId,
  EnvironmentTuningParams,
} from "@/motion/environment/types";
import type { MotionMode } from "@/motion/policy";
import styles from "@/app/prototype/hero/page.module.css";

type ChapterKey = "hero" | "nuvora" | "talkyy" | "wordloom";

export function HeroPrototypeHarness() {
  const [forcedMode, setForcedMode] = useState<MotionMode | "auto">("auto");
  const [replayTrigger, setReplayTrigger] = useState(0);
  const [scrubProgress, setScrubProgress] = useState<number | null>(null);
  const [motionState, setMotionState] = useState<HeroMotionStateReport | null>(
    null
  );
  const [treatment, setTreatment] = useState<EnvironmentTreatmentId>("bg-a");
  const [tuning, setTuning] = useState<EnvironmentTuningParams>({
    ...MATERIAL_PRESETS["bg-a"].defaults,
    quality: "auto",
  });
  const telemetryRef = useRef<EnvironmentTelemetry | null>(null);
  const [activeChapter, setActiveChapter] = useState<ChapterKey>("hero");
  const [scrollProgress, setScrollProgress] = useState(0);

  const effectiveMode: MotionMode =
    motionState?.mode ?? (forcedMode === "auto" ? "full" : forcedMode);

  useEffect(() => {
    const updateScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? window.scrollY / max : 0;
      setScrollProgress(Math.max(0, Math.min(1, ratio)));

      const sections: Array<{ id: string; mode: ChapterKey }> = [
        { id: "wordloom", mode: "wordloom" },
        { id: "talkyy", mode: "talkyy" },
        { id: "nuvora", mode: "nuvora" },
        { id: "top", mode: "hero" },
      ];
      const readingLine = window.innerHeight * 0.35;
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= readingLine) {
          setActiveChapter(s.mode);
          break;
        }
      }
    };

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, []);

  const handleTreatmentChange = useCallback((next: EnvironmentTreatmentId) => {
    setTreatment(next);
    if (next !== "off") {
      setTuning((prev) => ({
        ...MATERIAL_PRESETS[next].defaults,
        quality: prev.quality,
      }));
    }
  }, []);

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
      <ReactiveEnvironment
        mode={effectiveMode}
        treatment={treatment}
        tuning={tuning}
        onTelemetryRef={telemetryRef}
      />

      <EnvironmentControls
        treatment={treatment}
        tuning={tuning}
        telemetryRef={telemetryRef}
        onTreatmentChange={handleTreatmentChange}
        onTuningChange={setTuning}
      />

      <ChapterProgressRail
        activeId={activeChapter === "hero" ? "top" : activeChapter}
        scrollProgress={scrollProgress}
      />

      <HeroSection
        forcedMode={forcedMode}
        replayTrigger={replayTrigger}
        scrubProgress={scrubProgress}
        onMotionStateChange={setMotionState}
      />

      <div id="work" data-exhibitions-root="true">
        <NuvoraExhibition mode={effectiveMode} />
        <TalkyyExhibition mode={effectiveMode} />
        <WordloomExhibition mode={effectiveMode} />
      </div>

      {/* Prototype inspection bar placed cleanly below the exhibitions */}
      <section
        className={styles.inspectorSection}
        aria-label="PRT-B.1 Prototype Controls"
      >
        <div className={styles.inspectorInner}>
          <div className={styles.inspectorMeta}>
            <span className={styles.inspectorTag}>
              PRT-B.1 PROTOTYPE CONTROLS
            </span>
            <span
              className={styles.inspectorReadout}
              data-motion-readout="true"
            >
              mode: {motionState?.mode ?? "auto"} · layout:{" "}
              {motionState?.layout ?? "—"} · phase:{" "}
              {motionState?.phase ?? "idle"} · progress:{" "}
              {motionState ? `${Math.round(motionState.progress * 100)}%` : "—"}{" "}
              · chapter: {activeChapter} · env: {treatment}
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

      <div
        className={styles.anchorLandmarks}
        aria-label="Future section landmarks"
      >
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
