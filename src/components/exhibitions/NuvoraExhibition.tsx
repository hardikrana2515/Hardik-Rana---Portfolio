"use client";

import { useEffect, useRef, useState } from "react";
import { ProjectPreviewStage } from "@/components/preview/ProjectPreviewStage";
import { EXHIBITION_PROJECTS } from "@/lib/exhibitions";
import { PROJECT_PREVIEW_CONFIGS } from "@/lib/preview-media";
import type { MotionMode } from "@/motion/policy";
import { ensureScrollTriggerRegistered, gsap } from "@/motion/scroll-trigger";
import styles from "./NuvoraExhibition.module.css";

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
  const [activeStageIndex, setActiveStageIndex] = useState(0);

  const project = EXHIBITION_PROJECTS.nuvora;
  const currentStage = LIFECYCLE_STAGES[activeStageIndex];

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || mode === "reduced") return;

    ensureScrollTriggerRegistered();

    const ctx = gsap.context(() => {
      const stageEl = section.querySelector<HTMLElement>(
        '[data-exhibition-stage="nuvora"]'
      );
      if (!stageEl) return;

      gsap.fromTo(
        stageEl,
        { y: mode === "adaptive" ? 16 : 36 },
        {
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top 82%",
            end: "top 25%",
            scrub: mode === "adaptive" ? 0.15 : 0.3,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, [mode]);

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
              src="/media/projects/nuvora/optimized/nuvora-icon-512.webp"
              alt=""
              width={22}
              height={22}
            />
            <span>{project.chapter} / NUVORA — INTELLIGENCE UNFOLD</span>
          </div>
          <h2 id="nuvora-heading" className={styles.title}>
            {project.title}
          </h2>
          <p className={styles.subtitle}>{project.summary}</p>
        </div>
      </div>

      <div className={styles.grid}>
        <div data-exhibition-stage="nuvora">
          <ProjectPreviewStage
            config={PROJECT_PREVIEW_CONFIGS.nuvora}
            mode={mode}
          />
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
