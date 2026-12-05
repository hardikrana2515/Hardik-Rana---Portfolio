"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { ABOUT_DATA, CONTACT_INFO } from "@/lib/homepage-content";
import type { MotionMode } from "@/motion/policy";
import { ensureScrollTriggerRegistered, gsap } from "@/motion/scroll-trigger";
import styles from "./HomepageSections.module.css";

interface AboutSectionProps {
  mode: MotionMode;
  onContactClick: () => void;
}

/**
 * D-04 About (Chapter 05 — The Engineer Behind the Interface).
 * Implements MOT-18 & MOT-19: portrait aperture reveal + editorial exchange.
 */
export function AboutSection({ mode, onContactClick }: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || mode === "reduced") return;

    ensureScrollTriggerRegistered();
    const ctx = gsap.context(() => {
      const rule = el.querySelector('[data-about-anim="rule"]');
      const portrait = el.querySelector('[data-about-anim="portrait"]');
      const copy = el.querySelector('[data-about-anim="copy"]');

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
      if (portrait) {
        tl.fromTo(
          portrait,
          { clipPath: "inset(12% 0% 12% 0%)", opacity: 0.4 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            opacity: 1,
            duration: 0.65,
            ease: "power3.out",
          },
          0.08
        );
      }
      if (copy) {
        tl.fromTo(
          copy,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" },
          0.14
        );
      }
    }, el);

    return () => ctx.revert();
  }, [mode]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className={styles.sectionRoot}
      aria-labelledby="about-heading"
      data-chapter-section="about"
    >
      <div className={styles.sectionInner}>
        <div className={styles.sectionRule} data-about-anim="rule" />
        <p className={styles.chapterEyebrow}>05 — About</p>
        <h2 id="about-heading" className={styles.sectionHeading}>
          {ABOUT_DATA.heading}
        </h2>

        <div className={styles.aboutGrid}>
          <div className={styles.aboutPortraitFrame} data-about-anim="portrait">
            <Image
              src="/media/hero/p06-hero-desktop.webp"
              alt="Hardik Rana — Full-Stack Developer"
              width={380}
              height={475}
              className={styles.aboutPortraitImg}
            />
          </div>

          <div data-about-anim="copy">
            <p className={styles.aboutBody}>{ABOUT_DATA.bio}</p>

            <ul
              className={styles.aboutPrinciples}
              aria-label="Engineering principles"
            >
              {ABOUT_DATA.principles.map((p) => (
                <li key={p} className={styles.aboutPrincipleItem}>
                  {p}
                </li>
              ))}
            </ul>

            <p className={styles.aboutAvailability}>
              {ABOUT_DATA.availability}
            </p>

            <div className={styles.aboutActions}>
              <a
                href={CONTACT_INFO.resumeHref}
                download={CONTACT_INFO.resumeDownload}
                className={`${styles.primaryBtnLink} ic-press`}
              >
                <span>Download Resume</span>
                <span aria-hidden="true">↓</span>
              </a>
              <button
                type="button"
                className={`${styles.secondaryBtnLink} ic-press`}
                onClick={onContactClick}
              >
                <span>Get in Touch</span>
                <span className="ic-arrow-shift" aria-hidden="true">
                  →
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
