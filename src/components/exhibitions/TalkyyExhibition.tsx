"use client";

import { useEffect, useRef, useState } from "react";
import { EXHIBITION_PROJECTS } from "@/lib/exhibitions";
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
      const leftPlane = section.querySelector<HTMLElement>(
        '[data-talkyy-plane="left"]'
      );
      const rightPlane = section.querySelector<HTMLElement>(
        '[data-talkyy-plane="right"]'
      );

      const offset = mode === "adaptive" ? 16 : 44;

      if (leftPlane) {
        gsap.fromTo(
          leftPlane,
          { x: -offset, opacity: 0.55 },
          {
            x: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 80%",
              end: "top 25%",
              scrub: mode === "adaptive" ? 0.15 : 0.25,
            },
          }
        );
      }

      if (rightPlane) {
        gsap.fromTo(
          rightPlane,
          { x: offset, opacity: 0.55 },
          {
            x: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 80%",
              end: "top 25%",
              scrub: mode === "adaptive" ? 0.15 : 0.25,
            },
          }
        );
      }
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

      <div className={styles.opposingStage}>
        <div className={styles.planeCard} data-talkyy-plane="left">
          <img
            src="/media/projects/talkyy/talkyy-office-banner.webp"
            alt="Talkyy workspace and real-time environment banner"
            width={1200}
            height={400}
            loading="lazy"
          />
          <p className={styles.planeCaption}>
            Room Presence &amp; Real-Time Workspace Environment
          </p>
        </div>

        <div className={styles.planeCard} data-talkyy-plane="right">
          <img
            src="/media/projects/talkyy/talkyy-horizontal-clean.webp"
            alt="Talkyy brand mark and messaging identity"
            width={960}
            height={345}
            loading="lazy"
          />
          <p className={styles.planeCaption}>
            Socket.IO Signaling + WebRTC Peer / Relay Negotiation
          </p>
        </div>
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
