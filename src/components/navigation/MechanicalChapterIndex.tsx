"use client";

import {
  getAvailableChapterIndexItems,
  type GlobalChapterDefinition,
  type GlobalChapterId,
} from "@/lib/navigation/chapters";
import styles from "./MechanicalChapterIndex.module.css";

interface MechanicalChapterIndexProps {
  activeChapterId: GlobalChapterId;
  onSelectChapter: (chapter: GlobalChapterDefinition) => void;
}

/**
 * MOT-04 Mechanical Chapter Index.
 * Compact right-gutter rail on wide desktop viewports (>= 1280px).
 * Synchronizes with global 35% reading-line chapter state without overlapping content.
 */
export function MechanicalChapterIndex({
  activeChapterId,
  onSelectChapter,
}: MechanicalChapterIndexProps) {
  const chapters = getAvailableChapterIndexItems();

  return (
    <aside
      className={styles.rail}
      aria-label="Chapter index"
      data-chapter-rail="true"
    >
      <ol className={styles.list}>
        {chapters.map((chapter) => {
          const isActive = chapter.id === activeChapterId;
          return (
            <li key={chapter.id} className={styles.item}>
              <button
                type="button"
                className={isActive ? styles.btnActive : styles.btn}
                aria-label={chapter.accessibleLabel}
                aria-current={isActive ? "step" : undefined}
                onClick={() => onSelectChapter(chapter)}
              >
                <span className={styles.label}>
                  {chapter.number} · {chapter.label}
                </span>
                <span className={styles.marker} aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
