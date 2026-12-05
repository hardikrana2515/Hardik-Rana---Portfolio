"use client";

import { useRef, useState } from "react";
import { M02_SOURCE } from "@/lib/m02-geometry";
import {
  getAvailableDesktopNavChapters,
  RESUME_ASSET,
  type GlobalChapterDefinition,
  type GlobalChapterId,
} from "@/lib/navigation/chapters";
import type { MotionMode } from "@/motion/policy";
import { MobileApertureMenu } from "@/components/navigation/MobileApertureMenu";

interface HeroHeaderProps {
  className?: string;
  innerClassName?: string;
  brandClassName?: string;
  navClassName?: string;
  navLinkClassName?: string;
  resumeClassName?: string;
  menuButtonClassName?: string;
  activeChapterId?: GlobalChapterId;
  onNavigateChapter?: (chapter: GlobalChapterDefinition) => void;
  motionMode?: MotionMode;
}

/**
 * Global editorial header (PRT-C).
 * Renders independent M02 monogram, available desktop chapter links with direction-aware
 * brass underlines, Resume download, and MOT-05 fullscreen mobile architectural menu (<1024px).
 */
export function HeroHeader({
  className,
  innerClassName,
  brandClassName,
  navClassName,
  navLinkClassName,
  resumeClassName,
  menuButtonClassName,
  activeChapterId = "home",
  onNavigateChapter,
  motionMode = "full",
}: HeroHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const desktopChapters = getAvailableDesktopNavChapters();

  const handleChapterClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    chapter: GlobalChapterDefinition
  ) => {
    if (!onNavigateChapter) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }
    e.preventDefault();
    onNavigateChapter(chapter);
  };

  return (
    <>
      <header className={className} data-hero-header="true">
        <div className={innerClassName}>
          <a
            href="#top"
            className={brandClassName}
            aria-label="Hardik Rana — Home"
            onClick={(e) => {
              if (!onNavigateChapter) return;
              if (
                e.button === 0 &&
                !e.metaKey &&
                !e.ctrlKey &&
                !e.shiftKey &&
                !e.altKey
              ) {
                e.preventDefault();
                window.scrollTo({
                  top: 0,
                  behavior: motionMode === "reduced" ? "auto" : "smooth",
                });
              }
            }}
          >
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
          </a>

          <nav className={navClassName} aria-label="Primary">
            {desktopChapters.map((item) => {
              const isActive = item.id === activeChapterId;
              return (
                <a
                  key={item.id}
                  href={`#${item.anchorId}`}
                  className={`${navLinkClassName ?? ""} ic-underline-link`.trim()}
                  aria-current={isActive ? "true" : undefined}
                  data-active={isActive ? "true" : undefined}
                  onClick={(e) => handleChapterClick(e, item)}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div
            style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}
          >
            <a
              href={RESUME_ASSET.href}
              download={RESUME_ASSET.download}
              className={`${resumeClassName ?? ""} ic-press`.trim()}
            >
              {RESUME_ASSET.label}
            </a>
            <button
              ref={buttonRef}
              type="button"
              className={`${menuButtonClassName ?? ""} ic-press`.trim()}
              aria-expanded={menuOpen}
              aria-controls="global-mobile-aperture-menu"
              aria-label={
                menuOpen ? "Close navigation menu" : "Open navigation menu"
              }
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? "Close" : "Menu"}
            </button>
          </div>
        </div>
      </header>

      <MobileApertureMenu
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        returnFocusRef={buttonRef}
        activeChapterId={activeChapterId}
        onSelectChapter={(chapter) => {
          if (onNavigateChapter) {
            onNavigateChapter(chapter);
          } else {
            const el = document.getElementById(chapter.anchorId);
            el?.scrollIntoView({
              behavior: motionMode === "reduced" ? "auto" : "smooth",
            });
          }
        }}
        motionMode={motionMode}
      />
    </>
  );
}
