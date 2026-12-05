"use client";

import { useEffect, useRef, useState } from "react";
import {
  CAPABILITY_CATEGORIES,
  type CapabilityItem,
} from "@/lib/homepage-content";
import type { MotionMode } from "@/motion/policy";
import { ensureScrollTriggerRegistered, gsap } from "@/motion/scroll-trigger";
import styles from "./HomepageSections.module.css";

interface CapabilitiesSectionProps {
  mode: MotionMode;
}

/**
 * D-02 Capabilities (Chapter 03 — Engineering Atlas).
 * Implements MOT-15 & MOT-16: all capability names remain visible; selecting or
 * focusing any capability reveals verified project evidence.
 */
export function CapabilitiesSection({ mode }: CapabilitiesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState<CapabilityItem>(
    CAPABILITY_CATEGORIES[0].items[0]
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
      if (cats.length) {
        tl.fromTo(
          cats,
          { y: 16, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.42,
            stagger: 0.05,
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
                <div className={styles.atlasItems}>
                  {category.items.map((item) => {
                    const isActive = selected.name === item.name;
                    return (
                      <button
                        key={item.name}
                        type="button"
                        className={`${isActive ? styles.capBtnActive : styles.capBtn} ic-press`}
                        aria-pressed={isActive}
                        onClick={() => setSelected(item)}
                      >
                        <span>{item.name}</span>
                        {item.stage === "learning" ? (
                          <span className={styles.capStageDot}>Learning</span>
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
            <p className={styles.evidenceBadge}>
              {selected.stage === "learning"
                ? "Currently Deepening"
                : "Demonstrated in Production & Projects"}
            </p>
            <h3 className={styles.evidenceTitle}>{selected.name}</h3>
            <p className={styles.evidenceText}>{selected.evidence}</p>
            <p className={styles.evidenceProjects}>
              Verified in: {selected.projects.join(" · ")}
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
