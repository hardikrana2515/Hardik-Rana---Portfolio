"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { LaptopFrame } from "@/components/preview/LaptopFrame";
import { CombinedDeviceShowcase } from "@/components/preview/CombinedDeviceShowcase";
import type { ExhibitionId } from "@/lib/exhibitions";
import { getPreviewAsset } from "@/lib/preview-media";
import { WORK_PROJECTS, WORK_PROJECTS_ORDER } from "@/lib/work-projects";
import type { MotionMode } from "@/motion/policy";
import {
  ensureScrollTriggerRegistered,
  gsap,
  ScrollTrigger,
} from "@/motion/scroll-trigger";
import styles from "./SelectedWorkExhibition.module.css";

interface SelectedWorkExhibitionProps {
  mode: MotionMode;
  onActiveProjectChange?: (projectId: ExhibitionId) => void;
  registerScrollToProject?: (fn: (id: ExhibitionId) => void) => void;
}

const HOLD_PROGRESS_TARGETS: Record<ExhibitionId, number> = {
  nuvora: 0.12,
  talkyy: 0.5,
  wordloom: 0.88,
};

export function SelectedWorkExhibition({
  mode,
  onActiveProjectChange,
  registerScrollToProject,
}: SelectedWorkExhibitionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pinnedStageRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isDesktopViewport, setIsDesktopViewport] = useState(false);

  const activeId = WORK_PROJECTS_ORDER[activeIndex] ?? "nuvora";
  const activeProject = WORK_PROJECTS[activeId];

  // Track >= 1024px so pinning only runs on desktop without reduced motion
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktopViewport(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const usePinnedDesktop = isDesktopViewport && mode !== "reduced";

  useEffect(() => {
    onActiveProjectChange?.(activeId);
  }, [activeId, onActiveProjectChange]);

  const scrollToProject = useCallback(
    (projectId: ExhibitionId) => {
      const st = scrollTriggerRef.current;
      if (usePinnedDesktop && st) {
        const targetProgress = HOLD_PROGRESS_TARGETS[projectId] ?? 0.12;
        const targetY = st.start + (st.end - st.start) * targetProgress;
        window.scrollTo({ top: targetY, behavior: "smooth" });
        return;
      }

      const cardEl = document.getElementById(projectId);
      if (cardEl) {
        cardEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [usePinnedDesktop]
  );

  useEffect(() => {
    registerScrollToProject?.(scrollToProject);
  }, [registerScrollToProject, scrollToProject]);

  // Restore last viewed project if returning from /work/<slug>
  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash.replace("#", "") as ExhibitionId;
    if (WORK_PROJECTS_ORDER.includes(hash)) {
      const timer = window.setTimeout(() => scrollToProject(hash), 80);
      return () => window.clearTimeout(timer);
    }
  }, [scrollToProject]);

  // Master Pinned ScrollTrigger Choreography (Desktop Full/Adaptive)
  useEffect(() => {
    const stage = pinnedStageRef.current;
    if (!usePinnedDesktop || !stage) {
      scrollTriggerRef.current = null;
      return;
    }

    ensureScrollTriggerRegistered();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: "top 6%",
          end: "+=240%",
          pin: true,
          scrub: mode === "adaptive" ? 0.2 : 0.35,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            const nextIdx = p < 0.31 ? 0 : p < 0.69 ? 1 : 2;
            setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${Math.max(
                0.04,
                p
              )})`;
            }
          },
        },
      });

      scrollTriggerRef.current = tl.scrollTrigger ?? null;

      // Project layers
      const textNuvora = stage.querySelector('[data-project-text="nuvora"]');
      const textTalkyy = stage.querySelector('[data-project-text="talkyy"]');
      const textWordloom = stage.querySelector(
        '[data-project-text="wordloom"]'
      );

      const laptopTalkyy = stage.querySelector('[data-laptop-layer="talkyy"]');
      const laptopWordloom = stage.querySelector(
        '[data-laptop-layer="wordloom"]'
      );

      const phoneTalkyy = stage.querySelector('[data-phone-layer="talkyy"]');
      const phoneWordloom = stage.querySelector(
        '[data-phone-layer="wordloom"]'
      );

      const deviceStage = stage.querySelector('[data-device-stage="true"]');

      // Initial states
      gsap.set([textTalkyy, textWordloom], {
        opacity: 0,
        y: 28,
      });
      gsap.set([laptopTalkyy, laptopWordloom, phoneTalkyy, phoneWordloom], {
        clipPath: "polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)",
      });

      // 0.00 -> 0.24: Nuvora hold
      tl.to({}, { duration: 0.24 });

      // 0.24 -> 0.38: Nuvora -> Talkyy transition
      tl.to(
        textNuvora,
        { opacity: 0, y: -24, duration: 0.1, ease: "power2.in" },
        0.24
      )
        .to(
          textTalkyy,
          { opacity: 1, y: 0, duration: 0.12, ease: "power3.out" },
          0.27
        )
        .to(
          [laptopTalkyy, phoneTalkyy],
          {
            clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
            duration: 0.14,
            ease: "power3.inOut",
            stagger: 0.02,
          },
          0.24
        );

      if (deviceStage) {
        tl.to(
          deviceStage,
          { y: -4, duration: 0.07, ease: "sine.inOut" },
          0.24
        ).to(deviceStage, { y: 0, duration: 0.07, ease: "sine.out" }, 0.31);
      }

      // 0.38 -> 0.62: Talkyy hold
      tl.to({}, { duration: 0.24 }, 0.38);

      // 0.62 -> 0.76: Talkyy -> Wordloom transition
      tl.to(
        textTalkyy,
        { opacity: 0, y: -24, duration: 0.1, ease: "power2.in" },
        0.62
      )
        .to(
          textWordloom,
          { opacity: 1, y: 0, duration: 0.12, ease: "power3.out" },
          0.65
        )
        .to(
          [laptopWordloom, phoneWordloom],
          {
            clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
            duration: 0.14,
            ease: "power2.inOut",
            stagger: 0.02,
          },
          0.62
        );

      if (deviceStage) {
        tl.to(
          deviceStage,
          { y: -4, duration: 0.07, ease: "sine.inOut" },
          0.62
        ).to(deviceStage, { y: 0, duration: 0.07, ease: "sine.out" }, 0.69);
      }

      // 0.76 -> 1.00: Wordloom hold before natural unpin
      tl.to({}, { duration: 0.24 }, 0.76);
    }, stage);

    return () => {
      scrollTriggerRef.current = null;
      ctx.revert();
    };
  }, [mode, usePinnedDesktop]);

  return (
    <section
      id="work"
      ref={sectionRef}
      className={styles.section}
      aria-label="Selected Work Exhibition"
      data-exhibitions-root="true"
    >
      {usePinnedDesktop ? (
        <div
          ref={pinnedStageRef}
          className={styles.pinnedStage}
          data-selected-work-stage="pinned"
          data-active-project={activeProject.id}
        >
          <div className={styles.topBar}>
            <div className={styles.sectionEyebrow}>
              <span className={styles.eyebrowRule} aria-hidden="true" />
              <span>Selected Work · {activeProject.number} / 03</span>
            </div>

            <div
              className={styles.projectSelector}
              role="navigation"
              aria-label="Jump to selected project"
            >
              {WORK_PROJECTS_ORDER.map((id, idx) => {
                const item = WORK_PROJECTS[id];
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-current={isSelected ? "true" : undefined}
                    className={
                      isSelected ? styles.selectorBtnActive : styles.selectorBtn
                    }
                    onClick={() => scrollToProject(id)}
                  >
                    {item.number} {item.title}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.progressTrack} aria-hidden="true">
            <div ref={progressBarRef} className={styles.progressFill} />
          </div>

          <div className={styles.exhibitionGrid}>
            {/* Left Editorial Metadata Column */}
            <div className={styles.infoColumn}>
              {WORK_PROJECTS_ORDER.map((id, idx) => {
                const proj = WORK_PROJECTS[id];
                const isActive = idx === activeIndex;
                return (
                  <div
                    key={id}
                    data-project-text={id}
                    aria-hidden={!isActive}
                    className={
                      isActive ? styles.infoLayerActive : styles.infoLayer
                    }
                  >
                    <div className={styles.metaHeader}>
                      <img
                        src={proj.brandIconSrc}
                        alt=""
                        width={24}
                        height={24}
                        className={styles.brandMark}
                      />
                      <span className={styles.projectNum}>{proj.number}</span>
                      <span className={styles.projectCategory}>
                        {proj.category}
                      </span>
                    </div>

                    <h2 className={styles.projectTitle}>{proj.title}</h2>
                    <p className={styles.projectRole}>{proj.role}</p>
                    <p className={styles.projectDesc}>{proj.conciseSummary}</p>

                    <div className={styles.actionsRow}>
                      <Link
                        href={`/work/${proj.id}`}
                        className={styles.primaryLink}
                        tabIndex={isActive ? 0 : -1}
                      >
                        View Project →
                      </Link>
                      <a
                        href={proj.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className={styles.secondaryLink}
                        tabIndex={isActive ? 0 : -1}
                      >
                        Visit Site ↗
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Dominant Unified Laptop + Smartphone Clickable Stage */}
            <Link
              href={`/work/${activeProject.id}`}
              className={styles.previewLink}
              aria-label={`Open ${activeProject.title} project experience`}
              data-pointer-pill-label="VIEW PROJECT"
              data-active-preview-link={activeProject.id}
            >
              <div className={styles.deviceStage} data-device-stage="true">
                <div className={styles.laptopWrap}>
                  <LaptopFrame
                    aspectRatio="1916 / 968"
                    deviceId="selected-work-laptop"
                  >
                    {WORK_PROJECTS_ORDER.map((id, idx) => {
                      const proj = WORK_PROJECTS[id];
                      const asset = getPreviewAsset(proj.laptopAssetId);
                      return (
                        <div
                          key={id}
                          className={styles.screenLayer}
                          data-laptop-layer={id}
                          style={{ zIndex: idx + 1 }}
                        >
                          <img
                            src={asset.src}
                            alt={idx === activeIndex ? asset.alt : ""}
                            width={asset.width}
                            height={asset.height}
                            loading={idx === 0 ? "eager" : "lazy"}
                            decoding="async"
                            className={styles.screenImg}
                            draggable={false}
                          />
                        </div>
                      );
                    })}
                  </LaptopFrame>
                </div>

                <div
                  className={styles.phoneWrap}
                  data-device-frame="mobile"
                  data-device-id="selected-work-mobile"
                >
                  <div className={styles.phoneShell}>
                    <div className={styles.phoneViewport}>
                      {WORK_PROJECTS_ORDER.map((id, idx) => {
                        const proj = WORK_PROJECTS[id];
                        const asset = getPreviewAsset(proj.mobileAssetId);
                        return (
                          <div
                            key={id}
                            className={styles.screenLayer}
                            data-phone-layer={id}
                            style={{ zIndex: idx + 1 }}
                          >
                            <img
                              src={asset.src}
                              alt={idx === activeIndex ? asset.alt : ""}
                              width={asset.width}
                              height={asset.height}
                              loading={idx === 0 ? "eager" : "lazy"}
                              decoding="async"
                              className={styles.screenImg}
                              draggable={false}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <span className={styles.previewHint} aria-hidden="true">
                Open {activeProject.title} Case Experience ↗
              </span>
            </Link>
          </div>
        </div>
      ) : (
        /* Mobile (<1024px) & Reduced Motion Independent Stacked Exhibition */
        <div data-selected-work-stage="stacked">
          <div className={styles.stackedHeader}>
            <div className={styles.sectionEyebrow}>
              <span className={styles.eyebrowRule} aria-hidden="true" />
              <span>Selected Work · 01 — 03</span>
            </div>
            <h2 className={styles.stackedHeading}>Engineered Systems</h2>
          </div>

          <div className={styles.stackedList}>
            {WORK_PROJECTS_ORDER.map((id) => {
              const proj = WORK_PROJECTS[id];
              const desktopAsset = getPreviewAsset(proj.laptopAssetId);
              const mobileAsset = getPreviewAsset(proj.mobileAssetId);
              return (
                <article
                  key={id}
                  id={id}
                  className={styles.stackedCard}
                  aria-labelledby={`work-title-${id}`}
                >
                  <div className={styles.stackedInfo}>
                    <div className={styles.metaHeader}>
                      <img
                        src={proj.brandIconSrc}
                        alt=""
                        width={22}
                        height={22}
                        className={styles.brandMark}
                      />
                      <span className={styles.projectNum}>{proj.number}</span>
                      <span className={styles.projectCategory}>
                        {proj.category}
                      </span>
                    </div>

                    <h3 id={`work-title-${id}`} className={styles.projectTitle}>
                      {proj.title}
                    </h3>
                    <p className={styles.projectRole}>{proj.role}</p>
                    <p className={styles.projectDesc}>{proj.conciseSummary}</p>

                    <div className={styles.actionsRow}>
                      <Link
                        href={`/work/${proj.id}`}
                        className={styles.primaryLink}
                      >
                        View Project →
                      </Link>
                      <a
                        href={proj.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className={styles.secondaryLink}
                      >
                        Visit Site ↗
                      </a>
                    </div>
                  </div>

                  <Link
                    href={`/work/${proj.id}`}
                    className={styles.previewLink}
                    aria-label={`Open ${proj.title} project experience`}
                  >
                    <CombinedDeviceShowcase
                      desktopAsset={desktopAsset}
                      mobileAsset={mobileAsset}
                      devicePrefix={`stacked-${id}`}
                    />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
