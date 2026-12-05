"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChapterProgressRail } from "@/components/environment/ChapterProgressRail";
import { ReactiveEnvironment } from "@/components/environment/ReactiveEnvironment";
import { SelectedWorkExhibition } from "@/components/exhibitions/SelectedWorkExhibition";
import { HeroSection } from "@/components/hero/HeroSection";
import type { HeroMotionStateReport } from "@/components/hero/HeroMotionController";
import type { ExhibitionId } from "@/lib/exhibitions";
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
  const [activeChapter, setActiveChapter] = useState<ChapterKey>("hero");
  const [activeProject, setActiveProject] = useState<ExhibitionId>("nuvora");
  const [scrollProgress, setScrollProgress] = useState(0);
  const scrollToProjectRef = useRef<((id: ExhibitionId) => void) | null>(null);

  const effectiveMode: MotionMode =
    motionState?.mode ?? (forcedMode === "auto" ? "full" : forcedMode);

  useEffect(() => {
    const updateScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? window.scrollY / max : 0;
      setScrollProgress(Math.max(0, Math.min(1, ratio)));

      const workEl = document.getElementById("work");
      const readingLine = window.innerHeight * 0.35;
      if (workEl && workEl.getBoundingClientRect().top <= readingLine) {
        setActiveChapter(activeProject);
      } else {
        setActiveChapter("hero");
      }
    };

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, [activeProject]);

  const handleSelectChapter = useCallback((id: string) => {
    if (id === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (id === "nuvora" || id === "talkyy" || id === "wordloom") {
      scrollToProjectRef.current?.(id);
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
      <ReactiveEnvironment mode={effectiveMode} />

      <ChapterProgressRail
        activeId={activeChapter === "hero" ? "top" : activeChapter}
        scrollProgress={scrollProgress}
        onSelectChapter={handleSelectChapter}
      />

      <HeroSection
        forcedMode={forcedMode}
        replayTrigger={replayTrigger}
        scrubProgress={scrubProgress}
        onMotionStateChange={setMotionState}
      />

      <SelectedWorkExhibition
        mode={effectiveMode}
        onActiveProjectChange={setActiveProject}
        registerScrollToProject={(fn) => {
          scrollToProjectRef.current = fn;
        }}
      />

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
              · chapter: {activeChapter}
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
