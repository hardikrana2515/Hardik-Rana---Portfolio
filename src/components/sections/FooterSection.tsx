"use client";

import { IdentityWordmark } from "@/components/hero/IdentityWordmark";
import { M02_SOURCE } from "@/lib/m02-geometry";
import { HERO_WORDMARK_HORIZONTAL } from "@/lib/hero-identity";
import { CONTACT_INFO } from "@/lib/homepage-content";
import type { MotionMode } from "@/motion/policy";
import styles from "./HomepageSections.module.css";

interface FooterSectionProps {
  mode: MotionMode;
}

/**
 * D-07 Footer (Signature Resolution — MOT-23).
 * Uses the exact approved M02 HR monogram and custom HARDIK RANA SVG wordmark.
 * Not registered as a numbered chapter.
 */
export function FooterSection({ mode }: FooterSectionProps) {
  const handleBackToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: mode === "reduced" ? "auto" : "smooth",
    });
  };

  return (
    <footer className={styles.footerRoot} data-portfolio-footer="true">
      <div className={styles.sectionInner}>
        <div className={styles.footerTopRow}>
          <div className={styles.footerIdentityBlock}>
            <svg
              viewBox={M02_SOURCE.viewBox}
              width={44}
              height={28}
              aria-hidden="true"
            >
              <path d={M02_SOURCE.outerPath} fill={M02_SOURCE.fills.ivory} />
              <path d={M02_SOURCE.counterPath} fill={M02_SOURCE.fills.canvas} />
              <rect
                x={M02_SOURCE.crossbar.x}
                y={M02_SOURCE.crossbar.y}
                width={M02_SOURCE.crossbar.width}
                height={M02_SOURCE.crossbar.height}
                fill={M02_SOURCE.fills.brass}
              />
            </svg>
            <div>
              <p className={styles.footerName}>Hardik Rana</p>
              <p className={styles.footerRole}>
                Full-Stack Developer · Surat, Gujarat, India · Open to full-time
                &amp; freelance
              </p>
            </div>
          </div>

          <button
            type="button"
            className={`${styles.backToTopBtn} ic-press`}
            onClick={handleBackToTop}
          >
            Back to Top ↑
          </button>
        </div>

        {/* Monumental Custom HARDIK RANA SVG Wordmark */}
        <div className={styles.footerWordmarkWrap} data-footer-wordmark="true">
          <IdentityWordmark
            model={HERO_WORDMARK_HORIZONTAL}
            className={styles.footerWordmarkSvg}
          />
        </div>

        <div className={styles.footerMetaRow}>
          <nav
            className={styles.footerNavGroup}
            aria-label="Footer homepage navigation"
          >
            <a
              href="#work"
              className={`${styles.footerLink} ic-underline-link`}
            >
              Work
            </a>
            <a
              href="#experience"
              className={`${styles.footerLink} ic-underline-link`}
            >
              Experience
            </a>
            <a
              href="#capabilities"
              className={`${styles.footerLink} ic-underline-link`}
            >
              Capabilities
            </a>
            <a
              href="#about"
              className={`${styles.footerLink} ic-underline-link`}
            >
              About
            </a>
            <a
              href="#contact"
              className={`${styles.footerLink} ic-underline-link`}
            >
              Contact
            </a>
          </nav>

          <nav className={styles.footerNavGroup} aria-label="External links">
            <a
              href={`mailto:${CONTACT_INFO.email}`}
              className={`${styles.footerLink} ic-underline-link`}
            >
              Email
            </a>
            <a
              href={CONTACT_INFO.github}
              target="_blank"
              rel="noreferrer"
              className={`${styles.footerLink} ic-underline-link`}
            >
              GitHub ↗
            </a>
            <a
              href={CONTACT_INFO.linkedin}
              target="_blank"
              rel="noreferrer"
              className={`${styles.footerLink} ic-underline-link`}
            >
              LinkedIn ↗
            </a>
            <a
              href={CONTACT_INFO.resumeHref}
              download={CONTACT_INFO.resumeDownload}
              className={`${styles.footerLink} ic-underline-link`}
            >
              Resume ↓
            </a>
          </nav>
        </div>

        <div className={styles.footerBottom}>
          © {new Date().getFullYear()} Hardik Rana. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
