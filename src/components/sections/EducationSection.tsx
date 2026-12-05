"use client";

import { useEffect, useRef } from "react";
import { EDUCATION_RECORDS } from "@/lib/homepage-content";
import type { MotionMode } from "@/motion/policy";
import { ensureScrollTriggerRegistered, gsap } from "@/motion/scroll-trigger";
import styles from "./HomepageSections.module.css";

interface EducationSectionProps {
  mode: MotionMode;
}

/**
 * D-05 Education (Chapter 06 — Foundations of Engineering).
 * Implements MOT-20: animated horizontal academic timeline on desktop,
 * vertical progression on mobile, 2020 -> 2022 -> 2026 (Completed).
 */
export function EducationSection({ mode }: EducationSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || mode === "reduced") return;

    ensureScrollTriggerRegistered();
    const ctx = gsap.context(() => {
      const rule = el.querySelector('[data-edu-anim="rule"]');
      const track = el.querySelector('[data-edu-anim="track"]');
      const nodes = el.querySelectorAll('[data-edu-anim="node"]');

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top 80%",
          once: true,
        },
      });

      if (rule) {
        tl.fromTo(
          rule,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.45, ease: "power3.inOut" },
          0
        );
      }
      if (track) {
        tl.fromTo(
          track,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.7, ease: "power2.inOut" },
          0.1
        );
      }
      if (nodes.length) {
        tl.fromTo(
          nodes,
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            stagger: 0.16,
            ease: "power3.out",
          },
          0.18
        );
      }
    }, el);

    return () => ctx.revert();
  }, [mode]);

  return (
    <section
      id="education"
      ref={sectionRef}
      className={styles.sectionRoot}
      aria-labelledby="education-heading"
      data-chapter-section="education"
    >
      <div className={styles.sectionInner}>
        <div className={styles.sectionRule} data-edu-anim="rule" />
        <p className={styles.chapterEyebrow}>06 — Education</p>
        <h2 id="education-heading" className={styles.sectionHeading}>
          Foundations of Engineering
        </h2>

        <div className={styles.timelineWrap}>
          <div
            className={styles.timelineTrack}
            data-edu-anim="track"
            aria-hidden="true"
          />

          <ol className={styles.timelineList}>
            {EDUCATION_RECORDS.map((edu, idx) => {
              const isFinal = idx === EDUCATION_RECORDS.length - 1;
              return (
                <li
                  key={edu.degree}
                  className={
                    isFinal ? styles.timelineNodeFinal : styles.timelineNode
                  }
                  data-edu-anim="node"
                >
                  <div className={styles.timelineMarkerRow}>
                    <span
                      className={
                        isFinal ? styles.timelineDotFinal : styles.timelineDot
                      }
                      aria-hidden="true"
                    />
                    <span className={styles.eduYear}>{edu.year}</span>
                    {edu.status ? (
                      <span className={styles.eduStatusBadge}>
                        {edu.status}
                      </span>
                    ) : null}
                  </div>
                  <h3 className={styles.eduDegree}>{edu.degree}</h3>
                  <p className={styles.eduInst}>
                    {edu.institution}, {edu.location}
                  </p>
                  <p className={styles.eduScore}>{edu.score}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
