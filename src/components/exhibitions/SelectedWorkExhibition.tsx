"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { CombinedDeviceShowcase } from "@/components/preview/CombinedDeviceShowcase";
import { LaptopFrame } from "@/components/preview/LaptopFrame";
import type { ExhibitionId } from "@/lib/exhibitions";
import { saveWorkRestorationState } from "@/lib/navigation/chapters";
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
  nuvora: 0.14,
  talkyy: 0.5,
  wordloom: 0.86,
};

// Pixel grid dimensions matching pixel-transition.webflow.io aesthetic
const LAPTOP_COLS = 12;
const LAPTOP_ROWS = 6;
const PHONE_COLS = 5;
const PHONE_ROWS = 9;

function buildPixelCells(cols: number, rows: number) {
  return Array.from({ length: cols * rows }, (_, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    return {
      id: idx,
      x: col / cols,
      y: row / rows,
      w: 1 / cols + 0.008,
      h: 1 / rows + 0.008,
    };
  });
}

const LAPTOP_PIXELS = buildPixelCells(LAPTOP_COLS, LAPTOP_ROWS);
const PHONE_PIXELS = buildPixelCells(PHONE_COLS, PHONE_ROWS);

function resolveNextIndexWithHysteresis(
  progress: number,
  currentIndex: number
): number {
  if (currentIndex === 0) {
    if (progress >= 0.67) return 2;
    if (progress >= 0.33) return 1;
    return 0;
  }
  if (currentIndex === 1) {
    if (progress >= 0.67) return 2;
    if (progress <= 0.27) return 0;
    return 1;
  }
  if (progress <= 0.27) return 0;
  if (progress <= 0.61) return 1;
  return 2;
}

export function SelectedWorkExhibition({
  mode,
  onActiveProjectChange,
  registerScrollToProject,
}: SelectedWorkExhibitionProps) {
  const uid = useId().replace(/:/g, "");
  const laptopMaskId = `${uid}-laptop-pixel-mask`;
  const phoneMaskId = `${uid}-phone-pixel-mask`;

  const sectionRef = useRef<HTMLElement>(null);
  const pinnedStageRef = useRef<HTMLDivElement>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  const infoCardRef = useRef<HTMLDivElement>(null);
  const deviceStageRef = useRef<HTMLDivElement>(null);
  const laptopIncomingRef = useRef<HTMLDivElement>(null);
  const phoneIncomingRef = useRef<HTMLDivElement>(null);
  const laptopMaskRef = useRef<SVGMaskElement>(null);
  const phoneMaskRef = useRef<SVGMaskElement>(null);

  const [committedIndex, setCommittedIndex] = useState(0);
  const [outgoingIndex, setOutgoingIndex] = useState<number | null>(null);
  const [transitionState, setTransitionState] = useState<
    "idle" | "transitioning"
  >("idle");
  const [isDesktopViewport, setIsDesktopViewport] = useState(false);

  const committedIndexRef = useRef(0);
  const requestedIndexRef = useRef(0);
  const directionRef = useRef<1 | -1>(1);
  const isTransitioningRef = useRef(false);
  const activeExchangeTlRef = useRef<gsap.core.Timeline | null>(null);
  const runExchangeRef = useRef<(idx: number) => void>(() => {});

  const activeId = WORK_PROJECTS_ORDER[committedIndex] ?? "nuvora";
  const activeProject = WORK_PROJECTS[activeId];
  const activeLaptopAsset = getPreviewAsset(activeProject.laptopAssetId);
  const activePhoneAsset = getPreviewAsset(activeProject.mobileAssetId);

  const outgoingProject =
    outgoingIndex !== null
      ? WORK_PROJECTS[WORK_PROJECTS_ORDER[outgoingIndex] ?? "nuvora"]
      : null;
  const outgoingLaptopAsset = outgoingProject
    ? getPreviewAsset(outgoingProject.laptopAssetId)
    : null;
  const outgoingPhoneAsset = outgoingProject
    ? getPreviewAsset(outgoingProject.mobileAssetId)
    : null;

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

  // Pre-decode all 3 overview pairs lightly when Selected Work mounts
  useEffect(() => {
    if (typeof window === "undefined") return;
    for (const id of WORK_PROJECTS_ORDER) {
      const p = WORK_PROJECTS[id];
      const l = getPreviewAsset(p.laptopAssetId);
      const m = getPreviewAsset(p.mobileAssetId);
      const img1 = new Image();
      img1.src = l.src;
      const img2 = new Image();
      img2.src = m.src;
    }
  }, []);

  const startProjectTransition = useCallback((targetIdx: number) => {
    if (targetIdx === committedIndexRef.current) return;

    requestedIndexRef.current = targetIdx;
    if (isTransitioningRef.current) {
      return;
    }

    const prevIdx = committedIndexRef.current;
    directionRef.current = targetIdx > prevIdx ? 1 : -1;
    isTransitioningRef.current = true;
    setTransitionState("transitioning");
    setOutgoingIndex(prevIdx);
    committedIndexRef.current = targetIdx;
    setCommittedIndex(targetIdx);
  }, []);

  useEffect(() => {
    runExchangeRef.current = startProjectTransition;
  }, [startProjectTransition]);

  // Pixelated Grid Transition (pixel-transition.webflow.io style) over Outgoing Screen — ZERO Black Screen
  useLayoutEffect(() => {
    if (outgoingIndex === null || !usePinnedDesktop) return;

    const infoEl = infoCardRef.current;
    const stageEl = deviceStageRef.current;
    const laptopIn = laptopIncomingRef.current;
    const phoneIn = phoneIncomingRef.current;
    const laptopPixels = laptopMaskRef.current?.querySelectorAll("rect");
    const phonePixels = phoneMaskRef.current?.querySelectorAll("rect");

    if (
      !infoEl ||
      !stageEl ||
      !laptopIn ||
      !phoneIn ||
      !laptopPixels?.length ||
      !phonePixels?.length
    ) {
      isTransitioningRef.current = false;
      setOutgoingIndex(null);
      setTransitionState("idle");
      return;
    }

    activeExchangeTlRef.current?.kill();

    const dir = directionRef.current;
    const dur = mode === "adaptive" ? 0.5 : 0.72;

    laptopIn.style.mask = `url(#${laptopMaskId})`;
    laptopIn.style.webkitMask = `url(#${laptopMaskId})`;
    phoneIn.style.mask = `url(#${phoneMaskId})`;
    phoneIn.style.webkitMask = `url(#${phoneMaskId})`;

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set([infoEl, stageEl, laptopIn, phoneIn], {
          clearProps: "clipPath,transform,opacity,mask,webkitMask",
        });
        gsap.set([laptopPixels, phonePixels], { opacity: 1, scale: 1 });
        isTransitioningRef.current = false;
        activeExchangeTlRef.current = null;
        setOutgoingIndex(null);

        if (requestedIndexRef.current !== committedIndexRef.current) {
          runExchangeRef.current(requestedIndexRef.current);
        } else {
          setTransitionState("idle");
        }
      },
    });

    activeExchangeTlRef.current = tl;

    // 1. Incoming laptop & phone pixels pop in with organic staggered grid (outgoing stays visible underneath!)
    tl.fromTo(
      laptopPixels,
      { opacity: 0, scale: 0.65, transformOrigin: "center center" },
      {
        opacity: 1,
        scale: 1,
        duration: 0.16,
        ease: "power2.out",
        stagger: {
          amount: dur * 0.65,
          grid: [LAPTOP_ROWS, LAPTOP_COLS],
          from: dir === 1 ? "random" : "edges",
        },
      },
      0
    )
      .fromTo(
        phonePixels,
        { opacity: 0, scale: 0.65, transformOrigin: "center center" },
        {
          opacity: 1,
          scale: 1,
          duration: 0.16,
          ease: "power2.out",
          stagger: {
            amount: dur * 0.62,
            grid: [PHONE_ROWS, PHONE_COLS],
            from: dir === 1 ? "random" : "edges",
          },
        },
        0.04
      )
      // 2. Subtle weighted studio scale pulse on device stage
      .fromTo(
        stageEl,
        { scale: 0.985, y: 4 },
        { scale: 1, y: 0, duration: dur, ease: "power3.out" },
        0
      )
      // 3. Crisp editorial typography entrance for the committed project
      .fromTo(
        infoEl,
        { y: dir * 22, opacity: 0 },
        { y: 0, opacity: 1, duration: dur * 0.68, ease: "power3.out" },
        0.06
      );
  }, [
    committedIndex,
    laptopMaskId,
    mode,
    outgoingIndex,
    phoneMaskId,
    usePinnedDesktop,
  ]);

  const scrollToProject = useCallback(
    (projectId: ExhibitionId, instant = false) => {
      const behavior: ScrollBehavior = instant ? "auto" : "smooth";
      const st = scrollTriggerRef.current;
      if (usePinnedDesktop && st) {
        const targetProgress = HOLD_PROGRESS_TARGETS[projectId] ?? 0.14;
        const targetY = st.start + (st.end - st.start) * targetProgress;
        window.scrollTo({ top: targetY, behavior });
        return;
      }

      const cardEl = document.getElementById(projectId);
      if (cardEl) {
        cardEl.scrollIntoView({ behavior, block: "start" });
      }
    },
    [usePinnedDesktop]
  );

  useEffect(() => {
    registerScrollToProject?.((id) => scrollToProject(id, false));
  }, [registerScrollToProject, scrollToProject]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash.replace("#", "") as ExhibitionId;
    if (WORK_PROJECTS_ORDER.includes(hash)) {
      const timer = window.setTimeout(() => scrollToProject(hash, true), 50);
      return () => window.clearTimeout(timer);
    }
  }, [scrollToProject]);

  // 1. Pro GSAP Cinematic Section Entrance Choreography
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !usePinnedDesktop) return;

    ensureScrollTriggerRegistered();

    const ctx = gsap.context(() => {
      const topBar = section.querySelector(
        '[data-exhibition-entrance="topbar"]'
      );
      const rule = section.querySelector('[data-exhibition-entrance="rule"]');
      const metaItems = section.querySelectorAll(
        '[data-exhibition-entrance="meta"] [data-entrance-stagger="true"]'
      );
      const laptopEl = section.querySelector(
        '[data-exhibition-entrance="laptop"]'
      );
      const phoneEl = section.querySelector(
        '[data-exhibition-entrance="phone"]'
      );

      const entranceTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 78%",
          toggleActions: "play none none reverse",
        },
      });

      if (rule) {
        entranceTl.fromTo(
          rule,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.5, ease: "power3.inOut" },
          0
        );
      }

      if (topBar) {
        entranceTl.fromTo(
          topBar,
          { y: -14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, ease: "power3.out" },
          0.05
        );
      }

      if (laptopEl) {
        entranceTl.fromTo(
          laptopEl,
          { y: 54, scale: 0.93, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, duration: 0.82, ease: "power4.out" },
          0.08
        );
      }

      if (phoneEl) {
        entranceTl.fromTo(
          phoneEl,
          { y: 72, scale: 0.9, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, duration: 0.85, ease: "power4.out" },
          0.18
        );
      }

      if (metaItems.length > 0) {
        entranceTl.fromTo(
          metaItems,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.62,
            stagger: 0.07,
            ease: "power3.out",
          },
          0.16
        );
      }
    }, section);

    return () => ctx.revert();
  }, [usePinnedDesktop]);

  // 2. Pinned Stage + Hysteresis Threshold Detection
  useEffect(() => {
    const stage = pinnedStageRef.current;
    if (!usePinnedDesktop || !stage) {
      scrollTriggerRef.current = null;
      return;
    }

    ensureScrollTriggerRegistered();

    const st = ScrollTrigger.create({
      trigger: stage,
      start: "top 5%",
      end: "+=200%",
      pin: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const nextIdx = resolveNextIndexWithHysteresis(
          self.progress,
          requestedIndexRef.current
        );
        if (nextIdx !== requestedIndexRef.current) {
          startProjectTransition(nextIdx);
        }
      },
    });

    scrollTriggerRef.current = st;

    return () => {
      activeExchangeTlRef.current?.kill();
      activeExchangeTlRef.current = null;
      isTransitioningRef.current = false;
      scrollTriggerRef.current = null;
      st.kill();
    };
  }, [startProjectTransition, usePinnedDesktop]);

  return (
    <section
      id="work"
      ref={sectionRef}
      className={styles.section}
      aria-label="Selected Work Exhibition"
      data-exhibitions-root="true"
    >
      {/* Unique SVG Pixel Grid Masks for Scroll-Driven Project Transitions */}
      <svg
        width={0}
        height={0}
        style={{ position: "absolute", pointerEvents: "none" }}
        aria-hidden="true"
      >
        <defs>
          <mask
            ref={laptopMaskRef}
            id={laptopMaskId}
            maskUnits="objectBoundingBox"
            maskContentUnits="objectBoundingBox"
          >
            {LAPTOP_PIXELS.map((p) => (
              <rect
                key={p.id}
                x={p.x}
                y={p.y}
                width={p.w}
                height={p.h}
                fill="#ffffff"
              />
            ))}
          </mask>
          <mask
            ref={phoneMaskRef}
            id={phoneMaskId}
            maskUnits="objectBoundingBox"
            maskContentUnits="objectBoundingBox"
          >
            {PHONE_PIXELS.map((p) => (
              <rect
                key={p.id}
                x={p.x}
                y={p.y}
                width={p.w}
                height={p.h}
                fill="#ffffff"
              />
            ))}
          </mask>
        </defs>
      </svg>

      {usePinnedDesktop ? (
        <div
          ref={pinnedStageRef}
          className={styles.pinnedStage}
          data-selected-work-stage="pinned"
          data-active-project={activeProject.id}
          data-transition-state={transitionState}
        >
          <div className={styles.topBar} data-exhibition-entrance="topbar">
            <div className={styles.sectionEyebrow}>
              <span
                className={styles.eyebrowRule}
                data-exhibition-entrance="rule"
                aria-hidden="true"
              />
              <span>Selected Work · {activeProject.number} / 03</span>
            </div>

            <div
              className={styles.projectSelector}
              role="navigation"
              aria-label="Jump to selected project"
            >
              {WORK_PROJECTS_ORDER.map((id, idx) => {
                const item = WORK_PROJECTS[id];
                const isSelected = idx === committedIndex;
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

          <div className={styles.exhibitionGrid}>
            <div className={styles.infoColumn} data-exhibition-entrance="meta">
              <div
                ref={infoCardRef}
                className={styles.infoCard}
                data-project-text={activeProject.id}
              >
                <div className={styles.metaHeader} data-entrance-stagger="true">
                  <img
                    src={activeProject.brandIconSrc}
                    alt=""
                    width={24}
                    height={24}
                    className={styles.brandMark}
                  />
                  <span className={styles.projectNum}>
                    {activeProject.number}
                  </span>
                  <span className={styles.projectCategory}>
                    {activeProject.category}
                  </span>
                </div>

                <h2
                  className={styles.projectTitle}
                  data-entrance-stagger="true"
                >
                  {activeProject.title}
                </h2>
                <p className={styles.projectRole} data-entrance-stagger="true">
                  {activeProject.role}
                </p>
                <p className={styles.projectDesc} data-entrance-stagger="true">
                  {activeProject.conciseSummary}
                </p>

                <div className={styles.actionsRow} data-entrance-stagger="true">
                  <Link
                    href={`/work/${activeProject.id}`}
                    className={`${styles.primaryLink} ic-press`}
                    onClick={() =>
                      saveWorkRestorationState({
                        projectId: activeProject.id,
                        scrollY: window.scrollY,
                        timestamp: Date.now(),
                      })
                    }
                  >
                    View Project →
                  </Link>
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.secondaryLink}
                  >
                    Visit Site ↗
                  </a>
                </div>
              </div>
            </div>

            <Link
              href={`/work/${activeProject.id}`}
              className={styles.previewLink}
              aria-label={`Open ${activeProject.title} project experience`}
              data-pointer-pill-label="VIEW PROJECT"
              data-active-preview-link={activeProject.id}
            >
              <div
                ref={deviceStageRef}
                className={styles.deviceStage}
                data-device-stage="true"
              >
                <div
                  className={styles.laptopWrap}
                  data-exhibition-entrance="laptop"
                >
                  <LaptopFrame
                    aspectRatio="1916 / 968"
                    deviceId="selected-work-laptop"
                  >
                    <div className={styles.screenSlot}>
                      {outgoingLaptopAsset ? (
                        <div
                          className={styles.screenOutgoing}
                          aria-hidden="true"
                        >
                          <img
                            src={outgoingLaptopAsset.src}
                            alt=""
                            width={outgoingLaptopAsset.width}
                            height={outgoingLaptopAsset.height}
                            className={styles.screenImg}
                            draggable={false}
                          />
                        </div>
                      ) : null}

                      <div
                        ref={laptopIncomingRef}
                        className={styles.screenIncoming}
                      >
                        <img
                          src={activeLaptopAsset.src}
                          alt={activeLaptopAsset.alt}
                          width={activeLaptopAsset.width}
                          height={activeLaptopAsset.height}
                          className={styles.screenImg}
                          draggable={false}
                        />
                      </div>
                    </div>
                  </LaptopFrame>
                </div>

                <div
                  className={styles.phoneWrap}
                  data-device-frame="mobile"
                  data-device-id="selected-work-mobile"
                  data-exhibition-entrance="phone"
                >
                  <div className={styles.phoneOuterRail}>
                    <div className={styles.phoneInnerBezel}>
                      <div
                        className={styles.phoneSpeakerSlit}
                        aria-hidden="true"
                      />
                      <div className={styles.phoneViewport}>
                        {outgoingPhoneAsset ? (
                          <div
                            className={styles.screenOutgoing}
                            aria-hidden="true"
                          >
                            <img
                              src={outgoingPhoneAsset.src}
                              alt=""
                              width={outgoingPhoneAsset.width}
                              height={outgoingPhoneAsset.height}
                              className={styles.screenImg}
                              draggable={false}
                            />
                          </div>
                        ) : null}

                        <div
                          ref={phoneIncomingRef}
                          className={styles.screenIncoming}
                        >
                          <img
                            src={activePhoneAsset.src}
                            alt={activePhoneAsset.alt}
                            width={activePhoneAsset.width}
                            height={activePhoneAsset.height}
                            className={styles.screenImg}
                            draggable={false}
                          />
                        </div>
                      </div>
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
                        className={`${styles.primaryLink} ic-press`}
                        onClick={() =>
                          saveWorkRestorationState({
                            projectId: proj.id,
                            scrollY: window.scrollY,
                            timestamp: Date.now(),
                          })
                        }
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
