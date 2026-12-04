"use client";

import { PORTFOLIO_CHAPTERS } from "@/lib/exhibitions";
import styles from "./ChapterProgressRail.module.css";

interface ChapterProgressRailProps {
  activeId: string;
  scrollProgress: number;
}

/**
 * MOT-04 Mechanical Chapter Index & right-edge precision tick rail.
 * Desktop-only (>=1024px) per MOT-04 ("Mobile no permanent rail").
 */
export function ChapterProgressRail({
  activeId,
  scrollProgress,
}: ChapterProgressRailProps) {
  const clamped = Math.max(0, Math.min(1, scrollProgress));

  return (
    <aside
      className={styles.rail}
      aria-label="Portfolio chapter index"
      data-chapter-rail="true"
    >
      <div className={styles.trackWrap} aria-hidden="true">
        <div className={styles.trackLine} />
        <div
          className={styles.trackIndicator}
          style={{ transform: `translateY(${clamped * 120}px)` }}
        />
      </div>

      <nav aria-label="Section chapters">
        <ol className={styles.list}>
          {PORTFOLIO_CHAPTERS.map((ch) => {
            const isActive = ch.id === activeId;
            return (
              <li key={ch.id}>
                <a
                  href={`#${ch.id}`}
                  className={isActive ? styles.linkActive : styles.link}
                  aria-current={isActive ? "location" : undefined}
                >
                  <span className={styles.num}>{ch.index}</span>
                  <span className={styles.label}>{ch.label}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>
    </aside>
  );
}
