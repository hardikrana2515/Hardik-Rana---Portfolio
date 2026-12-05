"use client";

import { useEffect, useRef, useState } from "react";
import { EDUCATION_RECORDS } from "@/lib/homepage-content";
import type { MotionMode } from "@/motion/policy";
import { ensureScrollTriggerRegistered, gsap } from "@/motion/scroll-trigger";
import styles from "./HomepageSections.module.css";

interface EducationSectionProps {
  mode: MotionMode;
}

const ANCHOR_POINTS = [
  { x: 150, y: 112 },
  { x: 450, y: 66 },
  { x: 750, y: 22 },
] as const;

/**
 * D-05 Education (Chapter 06 — Foundations of Engineering).
 * Implements MOT-20: interactive ascending timeline (2020 -> 2022 -> 2026)
 * with connected SVG milestone anchors on desktop and vertical flow on mobile.
 */
export function EducationSection({ mode }: EducationSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(2); // 2026 B.E. default focus

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || mode === "reduced") return;

    ensureScrollTriggerRegistered();
    const ctx = gsap.context(() => {
      const rule = el.querySelector('[data-edu-anim="rule"]');
      const path = el.querySelector<SVGPathElement>('[data-edu-anim="path"]');
      const nodes = el.querySelectorAll('[data-edu-anim="node"]');

      if (rule) {
        gsap.fromTo(
          rule,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.55,
            ease: "power3.inOut",
            scrollTrigger: {
              trigger: el,
              start: "top 82%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }

      if (path) {
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(path, {
          strokeDashoffset: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 78%",
            toggleActions: "play none none reverse",
          },
        });
      }

      if (nodes.length) {
        gsap.fromTo(
          nodes,
          { y: 32, opacity: 0, scale: 0.97 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.6,
            stagger: 0.14,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 78%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }
    }, el);

    return () => ctx.revert();
  }, [mode]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const path = el.querySelector<SVGPathElement>("[data-edu-anim='path']");
    if (!path || typeof path.getTotalLength !== "function") return;
    const len = path.getTotalLength();
    const targetProgress =
      activeIndex === 0 ? 0.22 : activeIndex === 1 ? 0.58 : 1;
    gsap.to(path, {
      strokeDashoffset: len * (1 - targetProgress),
      duration: 0.55,
      ease: "power2.out",
    });
  }, [activeIndex]);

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

        <div className={styles.ascTimelineWrap}>
          {/* Desktop Stepped Ascending Architectural Path with Integrated Milestone Anchors */}
          <svg
            viewBox="0 0 900 180"
            className={styles.ascTimelineSvg}
            aria-hidden="true"
          >
            <path
              d="M 40 112 L 290 112 L 320 66 L 590 66 L 620 22 L 860 22"
              fill="none"
              stroke="#262823"
              strokeWidth="1.5"
            />
            <path
              data-edu-anim="path"
              d="M 40 112 L 290 112 L 320 66 L 590 66 L 620 22 L 860 22"
              fill="none"
              stroke="#C7A66B"
              strokeWidth="2.2"
            />
            {ANCHOR_POINTS.map((pt, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <g
                  key={pt.x}
                  onClick={() => setActiveIndex(idx)}
                  style={{ cursor: "pointer" }}
                >
                  <line
                    x1={pt.x}
                    y1={pt.y}
                    x2={pt.x}
                    y2={180}
                    stroke={isSelected ? "#C7A66B" : "#4A4D45"}
                    strokeWidth={isSelected ? "1.4" : "1"}
                    strokeDasharray="3 3"
                  />
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected ? 7 : 5}
                    fill={isSelected ? "#C7A66B" : "#141514"}
                    stroke="#C7A66B"
                    strokeWidth="1.8"
                  />
                </g>
              );
            })}
          </svg>

          <ol className={styles.ascTimelineList}>
            {EDUCATION_RECORDS.map((edu, idx) => {
              const isSelected = idx === activeIndex;
              const isFinal = idx === EDUCATION_RECORDS.length - 1;
              const stepClass =
                idx === 0
                  ? styles.ascStepLow
                  : idx === 1
                    ? styles.ascStepMid
                    : styles.ascStepHigh;
              return (
                <li
                  key={edu.degree}
                  className={`${isSelected ? styles.ascNodeActive : styles.ascNode} ${stepClass}`}
                  data-edu-anim="node"
                >
                  <button
                    type="button"
                    className={styles.ascNodeBtn}
                    aria-pressed={isSelected}
                    onClick={() => setActiveIndex(idx)}
                  >
                    <div className={styles.timelineMarkerRow}>
                      <span
                        className={
                          isFinal ? styles.timelineDotFinal : styles.timelineDot
                        }
                        aria-hidden="true"
                      />
                      <span className={styles.eduYear}>{edu.year}</span>
                    </div>
                    <h3 className={styles.eduDegree}>{edu.degree}</h3>
                    <p className={styles.eduInst}>
                      {edu.institution}, {edu.location}
                    </p>
                    <p className={styles.eduScore}>{edu.score}</p>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
