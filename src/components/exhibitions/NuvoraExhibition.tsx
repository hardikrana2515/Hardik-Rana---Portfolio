"use client";

import { useEffect, useRef, useState } from "react";
import { EXHIBITION_PROJECTS } from "@/lib/exhibitions";
import type { MotionMode } from "@/motion/policy";
import { ensureScrollTriggerRegistered, gsap } from "@/motion/scroll-trigger";
import styles from "./NuvoraExhibition.module.css";

type NuvoraMediaMode = "overview" | "desktop" | "mobile" | "analytics";

const LIFECYCLE_STAGES = [
  {
    id: "INITIATED",
    detail:
      "Validates session claims and hashes the request payload before acquiring a Redis NX PX conversation lock.",
  },
  {
    id: "QUOTA_RESERVED",
    detail:
      "Reserves token budget against the documented 50k daily / 500k monthly ledger before provider dispatch.",
  },
  {
    id: "TURN_PERSISTED",
    detail:
      "Persists the user turn in MongoDB and checks the 8,000-token context / 5,000-token summarization trigger.",
  },
  {
    id: "PROVIDER_IN_FLIGHT",
    detail:
      "Streams context to Groq LLM with explicit lease tracking (90s recovery lease / 409 lock protection).",
  },
  {
    id: "PROVIDER_SUCCEEDED",
    detail:
      "Reconciles actual token consumption against the reservation ledger without fabricating concurrent guarantees.",
  },
  {
    id: "COMPLETED",
    detail:
      "Commits assistant turn, releases Redis lock, and updates RTK Query client state.",
  },
] as const;

interface NuvoraExhibitionProps {
  mode: MotionMode;
}

export function NuvoraExhibition({ mode }: NuvoraExhibitionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [mediaMode, setMediaMode] = useState<NuvoraMediaMode>("overview");
  const [activeStageIndex, setActiveStageIndex] = useState(0);

  const project = EXHIBITION_PROJECTS.nuvora;
  const currentStage = LIFECYCLE_STAGES[activeStageIndex];

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || mode === "reduced") return;

    ensureScrollTriggerRegistered();

    const ctx = gsap.context(() => {
      const desktopFrame = section.querySelector<HTMLElement>(
        '[data-nuvora-layer="desktop"]'
      );
      const mobileFrame = section.querySelector<HTMLElement>(
        '[data-nuvora-layer="mobile"]'
      );

      if (desktopFrame && mode === "full") {
        gsap.fromTo(
          desktopFrame,
          { scale: 0.92, y: 36, opacity: 0.7 },
          {
            scale: 1,
            y: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 82%",
              end: "top 25%",
              scrub: 0.3,
            },
          }
        );
      }

      if (mobileFrame) {
        gsap.fromTo(
          mobileFrame,
          { y: mode === "adaptive" ? 18 : 54, opacity: 0.5 },
          {
            y: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 75%",
              end: "top 22%",
              scrub: mode === "adaptive" ? 0.15 : 0.3,
            },
          }
        );
      }
    }, section);

    return () => ctx.revert();
  }, [mode, mediaMode]);

  return (
    <section
      id="nuvora"
      ref={sectionRef}
      className={styles.section}
      aria-labelledby="nuvora-heading"
      data-exhibition="nuvora"
    >
      <div className={styles.headerRow}>
        <div>
          <div className={styles.chapterMeta}>
            <img
              src="/media/projects/nuvora/nuvora-symbol-white.svg"
              alt=""
              width={20}
              height={20}
            />
            <span>{project.chapter} / NUVORA — INTELLIGENCE UNFOLD</span>
          </div>
          <h2 id="nuvora-heading" className={styles.title}>
            {project.title}
          </h2>
          <p className={styles.subtitle}>{project.summary}</p>
        </div>

        <div
          className={styles.modeBar}
          role="tablist"
          aria-label="Nuvora media views"
        >
          {(
            [
              ["overview", "Overview"],
              ["desktop", "Desktop"],
              ["mobile", "Mobile"],
              ["analytics", "Analytics"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={mediaMode === key}
              className={
                mediaMode === key ? styles.modeBtnActive : styles.modeBtn
              }
              onClick={() => setMediaMode(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.grid}>
        <div className={styles.mediaStage}>
          {mediaMode === "overview" ? (
            <div className={styles.overviewComposite}>
              <div className={styles.desktopFrame} data-nuvora-layer="desktop">
                <img
                  src="/media/projects/nuvora/nuvora-chat-desktop.webp"
                  alt="Nuvora desktop workspace chat interface"
                  width={1024}
                  height={528}
                  loading="lazy"
                />
              </div>
              <div className={styles.mobileFrame} data-nuvora-layer="mobile">
                <img
                  src="/media/projects/nuvora/nuvora-chat-mobile.webp"
                  alt="Nuvora mobile workspace chat interface"
                  width={468}
                  height={848}
                  loading="lazy"
                />
              </div>
            </div>
          ) : null}

          {mediaMode === "desktop" ? (
            <div className={styles.singleFrame}>
              <img
                src="/media/projects/nuvora/nuvora-chat-desktop.webp"
                alt="Nuvora desktop chat view"
                width={1024}
                height={528}
              />
            </div>
          ) : null}

          {mediaMode === "mobile" ? (
            <div className={styles.mobileFrame} style={{ margin: "0 auto" }}>
              <img
                src="/media/projects/nuvora/nuvora-chat-mobile.webp"
                alt="Nuvora mobile chat view"
                width={468}
                height={848}
              />
            </div>
          ) : null}

          {mediaMode === "analytics" ? (
            <div className={styles.singleFrame} style={{ maxWidth: 480 }}>
              <img
                src="/media/projects/nuvora/nuvora-usage-analytics.webp"
                alt="Nuvora token usage and quota analytics"
                width={980}
                height={1024}
              />
            </div>
          ) : null}
        </div>

        <div className={styles.sideColumn}>
          <div className={styles.lifecyclePanel}>
            <p className={styles.panelLabel}>
              Request State Architecture (MOT-11)
            </p>
            <ol className={styles.stageList}>
              {LIFECYCLE_STAGES.map((stage, idx) => (
                <li key={stage.id}>
                  <button
                    type="button"
                    className={
                      idx === activeStageIndex
                        ? styles.stageBtnActive
                        : styles.stageBtn
                    }
                    onClick={() => setActiveStageIndex(idx)}
                  >
                    <span>
                      0{idx + 1} · {stage.id}
                    </span>
                    <span aria-hidden="true">→</span>
                  </button>
                </li>
              ))}
            </ol>
            <p className={styles.stageDetail}>{currentStage.detail}</p>
          </div>

          <div className={styles.stackRow}>
            {project.stack.map((tech) => (
              <span key={tech} className={styles.stackTag}>
                {tech}
              </span>
            ))}
          </div>

          <p className={styles.evidenceNote}>{project.evidenceNote}</p>

          <div className={styles.linksRow}>
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className={styles.primaryLink}
            >
              Live Workspace ↗
            </a>
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className={styles.secondaryLink}
            >
              Source Repository ↗
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
