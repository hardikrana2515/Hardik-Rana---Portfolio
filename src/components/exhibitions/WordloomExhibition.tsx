"use client";

import { useEffect, useRef, useState } from "react";
import { ProjectPreviewStage } from "@/components/preview/ProjectPreviewStage";
import { EXHIBITION_PROJECTS } from "@/lib/exhibitions";
import { PROJECT_PREVIEW_CONFIGS } from "@/lib/preview-media";
import type { MotionMode } from "@/motion/policy";
import { ensureScrollTriggerRegistered, gsap } from "@/motion/scroll-trigger";
import styles from "./WordloomExhibition.module.css";

const EDITORIAL_STAGES = [
  {
    id: "discover",
    label: "Discover",
    heading: "Client-Side Paginated Discovery (PAGE_SIZE = 9)",
    body: "Published stories and notes render cleanly in Notes.jsx via client-side visibleCount pagination (PAGE_SIZE = 9), keeping reading rhythm fast and uncluttered.",
  },
  {
    id: "create",
    label: "Create",
    heading: "Validated CRUD & Cloudinary Media Pipeline",
    body: "notes.routes.js & notes.controller.js validate incoming fields explicitly before persisting documents and uploading attachments via Cloudinary with temporary file cleanup.",
  },
  {
    id: "publish",
    label: "Publish",
    heading: "JWT Authorization & Publication Exchange",
    body: "Route-level JWT verification separates author editing and deletion rights from public reading views without fabricated autosave or moderation claims.",
  },
] as const;

interface WordloomExhibitionProps {
  mode: MotionMode;
}

export function WordloomExhibition({ mode }: WordloomExhibitionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [stageIdx, setStageIdx] = useState(0);

  const project = EXHIBITION_PROJECTS.wordloom;
  const activeStage = EDITORIAL_STAGES[stageIdx];

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || mode === "reduced") return;

    ensureScrollTriggerRegistered();

    const ctx = gsap.context(() => {
      const frame = section.querySelector<HTMLElement>(
        '[data-wordloom-frame="true"]'
      );
      if (!frame) return;

      gsap.fromTo(
        frame,
        { y: mode === "adaptive" ? 16 : 36 },
        {
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top 82%",
            end: "top 25%",
            scrub: mode === "adaptive" ? 0.15 : 0.25,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, [mode]);

  return (
    <section
      id="wordloom"
      ref={sectionRef}
      className={styles.section}
      aria-labelledby="wordloom-heading"
      data-exhibition="wordloom"
    >
      <div className={styles.broadsheetHeader}>
        <div className={styles.chapterMeta}>
          <img
            src="/media/projects/wordloom/wordloom-icon.webp"
            alt=""
            width={22}
            height={22}
          />
          <span>{project.chapter} / WORDLOOM — EDITORIAL RESOLUTION</span>
        </div>
        <h2 id="wordloom-heading" className={styles.title}>
          {project.title}
        </h2>
      </div>

      <div className={styles.columns}>
        <div className={styles.colLead}>
          <p className={styles.summary}>{project.summary}</p>

          <div
            className={styles.stageTabs}
            role="tablist"
            aria-label="Wordloom publishing flow"
          >
            {EDITORIAL_STAGES.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                role="tab"
                aria-selected={idx === stageIdx}
                className={
                  idx === stageIdx ? styles.stageBtnActive : styles.stageBtn
                }
                onClick={() => setStageIdx(idx)}
              >
                {st.label}
              </button>
            ))}
          </div>

          <div className={styles.stageCard}>
            <p className={styles.stageTitle}>{activeStage.heading}</p>
            <p className={styles.stageCopy}>{activeStage.body}</p>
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
              Live Publication ↗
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

        <div className={styles.colMedia} data-wordloom-frame="true">
          <ProjectPreviewStage
            config={PROJECT_PREVIEW_CONFIGS.wordloom}
            mode={mode}
          />
        </div>
      </div>
    </section>
  );
}
