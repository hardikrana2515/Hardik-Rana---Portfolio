"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import {
  EXTERNAL_SOCIAL_LINKS,
  getAvailableMobileMenuChapters,
  RESUME_ASSET,
  type GlobalChapterDefinition,
  type GlobalChapterId,
} from "@/lib/navigation/chapters";
import { M02_SOURCE } from "@/lib/m02-geometry";
import type { MotionMode } from "@/motion/policy";
import styles from "./MobileApertureMenu.module.css";

interface MobileApertureMenuProps {
  isOpen: boolean;
  onClose: () => void;
  returnFocusRef: React.RefObject<HTMLButtonElement | null>;
  activeChapterId: GlobalChapterId;
  onSelectChapter: (chapter: GlobalChapterDefinition) => void;
  motionMode: MotionMode;
}

const emptySubscribe = () => () => {};

/**
 * MOT-05 Fullscreen Architectural Mobile Menu.
 * Portaled to document.body so #main-content can safely be marked inert while open.
 * Implements focus trap, Escape dismissal, scroll lock, rapid toggle safety, and resize auto-close.
 */
export function MobileApertureMenu({
  isOpen,
  onClose,
  returnFocusRef,
  activeChapterId,
  onSelectChapter,
  motionMode,
}: MobileApertureMenuProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const hasOpenedOnceRef = useRef(false);

  const chapters = getAvailableMobileMenuChapters();

  // Body scroll lock + #main-content inert management
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    const mainEl = document.getElementById("main-content");

    if (isOpen) {
      document.body.style.overflow = "hidden";
      mainEl?.setAttribute("inert", "");
    } else {
      document.body.style.overflow = prevOverflow;
      mainEl?.removeAttribute("inert");
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      mainEl?.removeAttribute("inert");
    };
  }, [isOpen]);

  // Auto-close on resize >= 1024px
  useEffect(() => {
    if (!isOpen) return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => {
      if (mq.matches) onClose();
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [isOpen, onClose]);

  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Focus trap + Escape key handling (capture phase on document for guaranteed reliability)
  useEffect(() => {
    if (!isOpen) return;

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [isOpen]);

  // Restore focus to Menu button when closed
  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (wasOpenRef.current && !isOpen) {
      returnFocusRef.current?.focus();
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, returnFocusRef]);

  // MOT-05 GSAP Opening & Closing Choreography
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!isClient || !dialog) return;

    tlRef.current?.kill();

    const items = dialog.querySelectorAll<HTMLElement>(
      '[data-menu-reveal="item"]'
    );
    const support = dialog.querySelectorAll<HTMLElement>(
      '[data-menu-reveal="support"]'
    );

    if (!isOpen && !hasOpenedOnceRef.current) {
      gsap.set(dialog, { display: "none", pointerEvents: "none" });
      return;
    }

    if (motionMode === "reduced") {
      if (isOpen) {
        hasOpenedOnceRef.current = true;
        gsap.set(dialog, {
          display: "block",
          pointerEvents: "auto",
          clipPath: "inset(0% 0% 0% 0%)",
          opacity: 1,
        });
        gsap.set([items, support], { y: 0, opacity: 1 });
      } else {
        gsap.set(dialog, { display: "none", pointerEvents: "none" });
      }
      return;
    }

    if (isOpen) {
      hasOpenedOnceRef.current = true;
      gsap.set(dialog, { display: "block", pointerEvents: "auto" });
      const tl = gsap.timeline();
      tlRef.current = tl;
      tl.fromTo(
        dialog,
        { clipPath: "inset(0% 0% 100% 0%)", opacity: 0.96 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          opacity: 1,
          duration: 0.24,
          ease: "power3.out",
        },
        0
      )
        .fromTo(
          items,
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.22,
            stagger: 0.035,
            ease: "power3.out",
          },
          0.06
        )
        .fromTo(
          support,
          { y: 10, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.2,
            stagger: 0.03,
            ease: "power2.out",
          },
          0.16
        );
    } else {
      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(dialog, { display: "none", pointerEvents: "none" });
        },
      });
      tlRef.current = tl;
      tl.to([support, items], {
        y: -8,
        opacity: 0,
        duration: 0.14,
        ease: "power2.in",
      }).to(
        dialog,
        {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 0.22,
          ease: "power3.in",
        },
        0.04
      );
    }

    return () => {
      tlRef.current?.kill();
    };
  }, [isOpen, isClient, motionMode]);

  if (!isClient || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      ref={dialogRef}
      id="global-mobile-aperture-menu"
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-hidden={!isOpen}
      aria-label="Site navigation"
      data-mobile-menu="true"
      style={{ display: "none" }}
    >
      <div className={styles.inner}>
        <div className={styles.topRow}>
          <a
            href="/prototype/hero#top"
            className={styles.brandLink}
            aria-label="Hardik Rana — Home"
            onClick={(e) => {
              const homeChapter = chapters.find((c) => c.id === "home");
              if (homeChapter) {
                e.preventDefault();
                onClose();
                onSelectChapter(homeChapter);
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

          <button
            ref={closeBtnRef}
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            Close
          </button>
        </div>

        <nav className={styles.chapterNav} aria-label="Chapters">
          {chapters.map((chapter) => {
            const isActive = chapter.id === activeChapterId;
            return (
              <div key={chapter.id} className={styles.chapterMask}>
                <a
                  href={chapter.href}
                  className={
                    isActive ? styles.chapterLinkActive : styles.chapterLink
                  }
                  aria-current={isActive ? "true" : undefined}
                  data-menu-reveal="item"
                  onClick={(e) => {
                    e.preventDefault();
                    onClose();
                    onSelectChapter(chapter);
                  }}
                >
                  <span className={styles.chapterNum}>{chapter.number}</span>
                  <span className={styles.chapterLabel}>{chapter.label}</span>
                  <span className={styles.chapterArrow} aria-hidden="true">
                    →
                  </span>
                </a>
              </div>
            );
          })}
        </nav>

        <div className={styles.supportBand}>
          <a
            href={RESUME_ASSET.href}
            download={RESUME_ASSET.download}
            className={styles.resumeBtn}
            data-menu-reveal="support"
            onClick={() => onClose()}
          >
            <span>{RESUME_ASSET.label}</span>
            <span aria-hidden="true">↓</span>
          </a>

          <div className={styles.socialRow}>
            {EXTERNAL_SOCIAL_LINKS.map((ext) => (
              <a
                key={ext.id}
                href={ext.href}
                target="_blank"
                rel="noreferrer"
                className={styles.socialLink}
                data-menu-reveal="support"
              >
                <span>{ext.label}</span>
                <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
