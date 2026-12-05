"use client";

import { useEffect, useRef } from "react";
import { EXPERIENCE_DATA, THIRD_PARTY_PLATFORMS } from "@/lib/homepage-content";
import type { MotionMode } from "@/motion/policy";
import { ensureScrollTriggerRegistered, gsap } from "@/motion/scroll-trigger";
import { TechLogoMark } from "./TechLogoMark";
import styles from "./HomepageSections.module.css";

interface ExperienceSectionProps {
  mode: MotionMode;
}

/**
 * D-01 Experience (Chapter 02 — Professional Chronology).
 * Implements MOT-14: chronological identity, editorial contributions, and
 * third-party platform integration showcase (Stripe, Shopify, QuickBooks, Plaid).
 */
export function ExperienceSection({ mode }: ExperienceSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || mode === "reduced") return;

    ensureScrollTriggerRegistered();
    const ctx = gsap.context(() => {
      const rule = el.querySelector('[data-exp-anim="rule"]');
      const chrono = el.querySelector('[data-exp-anim="chrono"]');
      const logos = el.querySelectorAll('[data-exp-anim="logo"]');
      const rows = el.querySelectorAll('[data-exp-anim="row"]');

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
      if (chrono) {
        tl.fromTo(
          chrono,
          { y: 34, scale: 0.985, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, duration: 0.65, ease: "power3.out" },
          0.08
        );
      }
      if (logos.length) {
        tl.fromTo(
          logos,
          { y: 12, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.35,
            stagger: 0.05,
            ease: "power2.out",
          },
          0.16
        );
      }
      if (rows.length) {
        tl.fromTo(
          rows,
          { x: 18, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.42,
            stagger: 0.07,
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
      id="experience"
      ref={sectionRef}
      className={styles.sectionRoot}
      aria-labelledby="experience-heading"
      data-chapter-section="experience"
    >
      <div className={styles.sectionInner}>
        <div className={styles.sectionRule} data-exp-anim="rule" />
        <p className={styles.chapterEyebrow}>02 — Experience</p>
        <h2 id="experience-heading" className={styles.sectionHeading}>
          Professional Chronology
        </h2>

        <div className={styles.expGrid}>
          <div className={styles.expChrono} data-exp-anim="chrono">
            <p className={styles.expYears}>JAN – JUL 2026</p>
            <h3 className={styles.expCompany}>{EXPERIENCE_DATA.company}</h3>
            <p className={styles.expMeta}>
              {EXPERIENCE_DATA.role} · {EXPERIENCE_DATA.type} ·{" "}
              {EXPERIENCE_DATA.location} · Product: {EXPERIENCE_DATA.product}
            </p>
            <p className={styles.expSummary}>{EXPERIENCE_DATA.summary}</p>

            <div className={styles.platformShowcase}>
              <p className={styles.platformShowcaseLabel}>
                Third-Party Integrations (Truence)
              </p>
              <div className={styles.platformRow}>
                {THIRD_PARTY_PLATFORMS.map((platform) => (
                  <div
                    key={platform.id}
                    className={styles.platformChip}
                    data-exp-anim="logo"
                  >
                    <TechLogoMark id={platform.id} size={22} />
                    <span>{platform.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <ul className={styles.expContribList}>
            {EXPERIENCE_DATA.contributions.map((item) => (
              <li
                key={item.area}
                className={styles.expContribRow}
                data-exp-anim="row"
              >
                <h4 className={styles.expContribArea}>{item.area}</h4>
                <p className={styles.expContribDetail}>{item.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
