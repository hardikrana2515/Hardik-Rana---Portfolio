"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ReactiveEnvironment } from "@/components/environment/ReactiveEnvironment";
import { SelectedWorkExhibition } from "@/components/exhibitions/SelectedWorkExhibition";
import { HeroSection } from "@/components/hero/HeroSection";
import type { HeroMotionStateReport } from "@/components/hero/HeroMotionController";
import { MechanicalChapterIndex } from "@/components/navigation/MechanicalChapterIndex";
import { AboutSection } from "@/components/sections/AboutSection";
import { CapabilitiesSection } from "@/components/sections/CapabilitiesSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { EducationSection } from "@/components/sections/EducationSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { FooterSection } from "@/components/sections/FooterSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import type { ExhibitionId } from "@/lib/exhibitions";
import type { InquiryPurpose } from "@/lib/homepage-content";
import {
  clearWorkRestorationState,
  readWorkRestorationState,
  type GlobalChapterDefinition,
  type GlobalChapterId,
} from "@/lib/navigation/chapters";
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
  const [globalChapterId, setGlobalChapterId] =
    useState<GlobalChapterId>("home");
  const [activeProject, setActiveProject] = useState<ExhibitionId>("nuvora");
  const [contactPurpose, setContactPurpose] = useState<InquiryPurpose>(
    "Full-time opportunity"
  );
  const scrollToProjectRef = useRef<((id: ExhibitionId) => void) | null>(null);

  const effectiveMode: MotionMode =
    motionState?.mode ?? (forcedMode === "auto" ? "full" : forcedMode);

  useEffect(() => {
    const orderedChapters: Array<{ id: GlobalChapterId; anchor: string }> = [
      { id: "contact", anchor: "contact" },
      { id: "education", anchor: "education" },
      { id: "about", anchor: "about" },
      { id: "services", anchor: "services" },
      { id: "capabilities", anchor: "capabilities" },
      { id: "experience", anchor: "experience" },
      { id: "work", anchor: "work" },
    ];

    const updateScroll = () => {
      const readingLine = window.innerHeight * 0.35;
      let matched: GlobalChapterId = "home";

      for (const ch of orderedChapters) {
        const el = document.getElementById(ch.anchor);
        if (el && el.getBoundingClientRect().top <= readingLine) {
          matched = ch.id;
          break;
        }
      }

      setGlobalChapterId(matched);
      setActiveChapter(matched === "work" ? activeProject : "hero");
    };

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, [activeProject]);

  // Explicit one-shot restoration when returning from /work/[slug]
  useEffect(() => {
    const restored = readWorkRestorationState();
    if (!restored) return;
    clearWorkRestorationState();

    const timer = window.setTimeout(() => {
      if (scrollToProjectRef.current) {
        scrollToProjectRef.current(restored.projectId);
      } else if (restored.scrollY > 0) {
        window.scrollTo({ top: restored.scrollY, behavior: "auto" });
      }
    }, 90);

    return () => window.clearTimeout(timer);
  }, []);

  const handleNavigateChapter = useCallback(
    (chapter: GlobalChapterDefinition) => {
      const behavior: ScrollBehavior =
        effectiveMode === "reduced" ? "auto" : "smooth";

      if (chapter.anchorId === "top") {
        window.scrollTo({ top: 0, behavior });
        return;
      }

      if (chapter.id === "work" && scrollToProjectRef.current) {
        scrollToProjectRef.current("nuvora");
        return;
      }

      const target = document.getElementById(chapter.anchorId);
      if (target) {
        target.scrollIntoView({ behavior, block: "start" });
      }
    },
    [effectiveMode]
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
      <ReactiveEnvironment mode={effectiveMode} />

      <HeroSection
        forcedMode={forcedMode}
        replayTrigger={replayTrigger}
        scrubProgress={scrubProgress}
        onMotionStateChange={setMotionState}
        activeChapterId={globalChapterId}
        onNavigateChapter={handleNavigateChapter}
      />

      <MechanicalChapterIndex
        activeChapterId={globalChapterId}
        onSelectChapter={handleNavigateChapter}
      />

      <SelectedWorkExhibition
        mode={effectiveMode}
        onActiveProjectChange={setActiveProject}
        registerScrollToProject={(fn) => {
          scrollToProjectRef.current = fn;
        }}
      />

      <ExperienceSection mode={effectiveMode} />

      <CapabilitiesSection mode={effectiveMode} />

      <ServicesSection
        mode={effectiveMode}
        onInquireService={(purpose) => {
          setContactPurpose(purpose);
          const contactEl = document.getElementById("contact");
          contactEl?.scrollIntoView({
            behavior: effectiveMode === "reduced" ? "auto" : "smooth",
            block: "start",
          });
        }}
      />

      <AboutSection
        mode={effectiveMode}
        onContactClick={() => {
          const contactEl = document.getElementById("contact");
          contactEl?.scrollIntoView({
            behavior: effectiveMode === "reduced" ? "auto" : "smooth",
            block: "start",
          });
        }}
      />

      <EducationSection mode={effectiveMode} />

      <ContactSection
        mode={effectiveMode}
        purpose={contactPurpose}
        onPurposeChange={setContactPurpose}
      />

      <FooterSection mode={effectiveMode} />
    </div>
  );
}
