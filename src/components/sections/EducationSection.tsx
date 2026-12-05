"use client";

import { useEffect, useRef } from "react";
import { ACHIEVEMENT_RECORD, EDUCATION_RECORDS } from "@/lib/homepage-content";
import type { MotionMode } from "@/motion/policy";
import { ensureScrollTriggerRegistered, gsap } from "@/motion/scroll-trigger";
import styles from "./HomepageSections.module.css";

interface EducationSectionProps {
  mode: MotionMode;
}

/**
 * D-05 Education and Achievements (Chapter 06 — Foundations of Engineering).
 * Implements MOT-20: chronological typography + SIH 2025 state-level selection.
 */
export function EducationSection({ mode }: EducationSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || mode === "reduced") return;

    ensureScrollTriggerRegistered();
    const ctx = gsap.context(() => {
      const rule = el.querySelector('[data-edu-anim="rule"]');
      const rows = el.querySelectorAll('[data-edu-anim="row"]');

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top 82%",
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
      if (rows.length) {
        tl.fromTo(
          rows,
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.44,
            stagger: 0.08,
            ease: "power3.out",
          },
          0.1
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

        <ol className={styles.eduList}>
          {EDUCATION_RECORDS.map((edu) => (
            <li key={edu.degree} className={styles.eduRow} data-edu-anim="row">
              <span className={styles.eduYear}>{edu.year}</span>
              <div>
                <h3 className={styles.eduDegree}>{edu.degree}</h3>
                <p className={styles.eduInst}>
                  {edu.institution} · {edu.location}
                </p>
              </div>
              <span className={styles.eduScore}>{edu.score}</span>
            </li>
          ))}
        </ol>

        <div className={styles.achievementBand} data-edu-anim="row">
          <h3 className={styles.achievementTitle}>
            {ACHIEVEMENT_RECORD.title}
          </h3>
          <p className={styles.achievementDetail}>
            {ACHIEVEMENT_RECORD.detail} · {ACHIEVEMENT_RECORD.year}
          </p>
        </div>
      </div>
    </section>
  );
}
