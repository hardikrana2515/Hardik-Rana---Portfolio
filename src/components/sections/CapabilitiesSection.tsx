"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  CAPABILITY_CATEGORIES,
  type CapabilityItem,
} from "@/lib/homepage-content";
import type { MotionMode } from "@/motion/policy";
import { ensureScrollTriggerRegistered, gsap } from "@/motion/scroll-trigger";
import { TechLogoMark } from "./TechLogoMark";
import styles from "./HomepageSections.module.css";

interface CapabilitiesSectionProps {
  mode: MotionMode;
}

/**
 * D-02 Capabilities (Chapter 03 — Engineering Atlas 2.0).
 * Implements MOT-15 & MOT-16: recognizable brand & symbolic SVG marks,
 * visible capability names, and integrated project evidence with case study links.
 */
export function CapabilitiesSection({ mode }: CapabilitiesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState<CapabilityItem>(
    CAPABILITY_CATEGORIES[0].items[4] // React default
  );

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || mode === "reduced") return;

    ensureScrollTriggerRegistered();
    const ctx = gsap.context(() => {
      const rule = el.querySelector('[data-cap-anim="rule"]');
      const cats = el.querySelectorAll('[data-cap-anim="cat"]');

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top 72%",
          toggleActions: "play none none reverse",
        },
      });

      if (rule) {
        tl.fromTo(
          rule,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.55, ease: "power3.inOut" },
          0
        );
      }
      if (cats.length) {
        tl.fromTo(
          cats,
          { y: 30, scale: 0.985, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.6,
            stagger: 0.06,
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
      id="capabilities"
      ref={sectionRef}
      className={styles.sectionRoot}
      aria-labelledby="capabilities-heading"
      data-chapter-section="capabilities"
    >
      <div className={styles.sectionInner}>
        <div className={styles.sectionRule} data-cap-anim="rule" />
        <p className={styles.chapterEyebrow}>03 — Capabilities</p>
        <h2 id="capabilities-heading" className={styles.sectionHeading}>
          Engineering Atlas
        </h2>

        <div className={styles.atlasLayout}>
          <div className={styles.atlasCategories}>
            {CAPABILITY_CATEGORIES.map((category) => (
              <div
                key={category.id}
                className={styles.atlasCatBlock}
                data-cap-anim="cat"
              >
                <h3 className={styles.atlasCatTitle}>{category.title}</h3>
                <div className={styles.atlasLogoGrid}>
                  {category.items.map((item) => {
                    const isActive = selected.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={
                          isActive
                            ? styles.atlasLogoTileActive
                            : styles.atlasLogoTile
                        }
                        aria-pressed={isActive}
                        onClick={() => setSelected(item)}
                      >
                        <span className={styles.atlasLogoWrap}>
                          <TechLogoMark id={item.id} size={38} />
                        </span>
                        <span className={styles.atlasLogoName}>
                          {item.name}
                        </span>
                        {item.stage === "learning" ? (
                          <span className={styles.capStageTag}>Learning</span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <aside
            className={styles.atlasEvidencePanel}
            aria-live="polite"
            data-capability-evidence="true"
          >
            <div className={styles.evidenceHeader}>
              <TechLogoMark id={selected.id} size={34} />
              <div>
                <p className={styles.evidenceBadge}>
                  {selected.stage === "learning"
                    ? "Learning & Foundations"
                    : "Demonstrated Capability"}
                </p>
                <h3 className={styles.evidenceTitle}>{selected.name}</h3>
              </div>
            </div>
            <p className={styles.evidenceText}>{selected.evidence}</p>
            <p className={styles.evidenceProjects}>
              Applied in: {selected.projects.join(" · ")}
            </p>
            {selected.caseStudyHref ? (
              <Link
                href={selected.caseStudyHref}
                className={`${styles.evidenceCaseLink} ic-underline-link`}
              >
                <span>Explore Case Study</span>
                <span className="ic-arrow-shift" aria-hidden="true">
                  →
                </span>
              </Link>
            ) : null}
          </aside>
        </div>
      </div>
    </section>
  );
}
