"use client";

import { M02_SOURCE } from "@/lib/m02-geometry";
import { CONTACT_INFO } from "@/lib/homepage-content";
import type { MotionMode } from "@/motion/policy";
import styles from "./HomepageSections.module.css";

interface FooterSectionProps {
  mode: MotionMode;
}

/**
 * D-07 Footer (Signature Resolution — MOT-23).
 * Not registered as a numbered chapter. Preserves M02 monogram, social links,
 * Resume, and Back to Top without replaying the hero intro.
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
        <div className={styles.footerRow}>
          <div className={styles.footerBrand}>
            <svg
              viewBox={M02_SOURCE.viewBox}
              width={38}
              height={24}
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
              <p className={styles.footerName}>HARDIK RANA</p>
              <p className={styles.footerRole}>
                Full-Stack Developer · Surat, India
              </p>
            </div>
          </div>

          <nav className={styles.footerLinks} aria-label="Footer links">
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
            <button
              type="button"
              className={`${styles.backToTopBtn} ic-press`}
              onClick={handleBackToTop}
            >
              Back to Top ↑
            </button>
          </nav>
        </div>

        <div className={styles.footerBottom}>
          © {new Date().getFullYear()} Hardik Rana. Built with Next.js,
          TypeScript, and GSAP.
        </div>
      </div>
    </footer>
  );
}
