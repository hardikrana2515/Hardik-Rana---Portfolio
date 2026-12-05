"use client";

import { useEffect, useRef, useState } from "react";
import { ProjectPreviewStage } from "@/components/preview/ProjectPreviewStage";
import { EXHIBITION_PROJECTS } from "@/lib/exhibitions";
import { PROJECT_PREVIEW_CONFIGS } from "@/lib/preview-media";
import type { MotionMode } from "@/motion/policy";
import { ensureScrollTriggerRegistered, gsap } from "@/motion/scroll-trigger";
import styles from "./TalkyyExhibition.module.css";

const SIGNAL_EVENTS = [
  {
    id: "message",
    label: "Message",
    route: "setup → join → message (AES-256 + HMAC-SHA256)",
    detail:
      "Encrypts payload client-side with a random 16-byte IV and HMAC-SHA256 integrity tag (ECDH group keys / worker-offloaded crypto) before Socket.IO room broadcast.",
  },
  {
    id: "typing",
    label: "Typing",
    route: "room:join → typing:start / typing:stop",
    detail:
      "Transient Socket.IO room presence signal scoped to active participants without persisting noisy ephemera.",
  },
  {
    id: "receipt",
    label: "Read Receipt",
    route: "message:delivered → message:read",
    detail:
      "Synchronizes per-participant read checkpoints alongside message reactions, edits, deletes, and live room polls.",
  },
  {
    id: "call",
    label: "Call Signaling",
    route: "call:offer → WebRTC ICE/SDP → group room track",
    detail:
      "Coordinates WebRTC session negotiation and group room tracking over Socket.IO; supports relay fallback when direct peer traversal is unavailable.",
  },
] as const;

interface TalkyyExhibitionProps {
  mode: MotionMode;
}

export function TalkyyExhibition({ mode }: TalkyyExhibitionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeEventIdx, setActiveEventIdx] = useState(0);

  const project = EXHIBITION_PROJECTS.talkyy;
  const activeEvent = SIGNAL_EVENTS[activeEventIdx];

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || mode === "reduced") return;

    ensureScrollTriggerRegistered();

    const ctx = gsap.context(() => {
      const stageEl = section.querySelector<HTMLElement>(
        '[data-exhibition-stage="talkyy"]'
      );
      if (!stageEl) return;

      const offset = mode === "adaptive" ? 16 : 36;
      gsap.fromTo(
        stageEl,
        { y: offset },
        {
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top 80%",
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
      id="talkyy"
      ref={sectionRef}
      className={styles.section}
      aria-labelledby="talkyy-heading"
      data-exhibition="talkyy"
    >
      <div className={styles.topSplit}>
        <div>
          <div className={styles.chapterMeta}>
            <img
              src="/media/projects/talkyy/talkyy-symbol-transparent.webp"
              alt=""
              width={22}
              height={23}
            />
            <span>{project.chapter} / TALKYY — CONNECTION RESOLUTION</span>
          </div>
          <h2 id="talkyy-heading" className={styles.title}>
            {project.title}
          </h2>
        </div>

        <p className={styles.summary}>{project.summary}</p>
      </div>

      <div data-exhibition-stage="talkyy" style={{ marginBottom: "2.5rem" }}>
        <ProjectPreviewStage
          config={PROJECT_PREVIEW_CONFIGS.talkyy}
          mode={mode}
        />
      </div>

      <div className={styles.signalStrip}>
        <div>
          <p
            className={styles.planeCaption}
            style={{ marginTop: 0, marginBottom: "0.75rem", color: "#c7a66b" }}
          >
            Signal Trace Explorer (MOT-12)
          </p>
          <div
            className={styles.signalTabs}
            role="tablist"
            aria-label="Talkyy signal events"
          >
            {SIGNAL_EVENTS.map((ev, idx) => (
              <button
                key={ev.id}
                type="button"
                role="tab"
                aria-selected={idx === activeEventIdx}
                className={
                  idx === activeEventIdx
                    ? styles.signalBtnActive
                    : styles.signalBtn
                }
                onClick={() => setActiveEventIdx(idx)}
              >
                {ev.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.signalReadout}>
          <p className={styles.signalRoute}>{activeEvent.route}</p>
          <p className={styles.signalBody}>{activeEvent.detail}</p>
        </div>
      </div>

      <div className={styles.bottomMeta}>
        <div className={styles.stackRow}>
          {project.stack.map((tech) => (
            <span key={tech} className={styles.stackTag}>
              {tech}
            </span>
          ))}
        </div>

        <div className={styles.linksRow}>
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noreferrer"
            className={styles.primaryLink}
          >
            Live App ↗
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

      <p className={styles.evidenceNote}>{project.evidenceNote}</p>
    </section>
  );
}
