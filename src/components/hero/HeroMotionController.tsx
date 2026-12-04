"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import gsap from "gsap";
import {
  computeWordmarkExpansionFrame,
  HERO_M02_REST,
  HERO_TIMING_DESKTOP,
  HERO_TIMING_MOBILE,
  HERO_WORDMARK_FOLDED,
  HERO_WORDMARK_HORIZONTAL,
  type HeroWordmarkLayout,
} from "@/lib/hero-identity";
import { resolveMotionMode, type MotionMode } from "@/motion/policy";
import { ensureScrollTriggerRegistered } from "@/motion/scroll-trigger";

const SESSION_INTRO_KEY = "hr-portfolio-hero-intro-seen";

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function subscribeViewportBucket(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("resize", callback);
  return () => window.removeEventListener("resize", callback);
}

function getViewportBucketSnapshot(): string {
  if (typeof window === "undefined") return "full-horizontal";
  const w = window.innerWidth;
  const layout: HeroWordmarkLayout = w >= 640 ? "horizontal" : "folded";
  const tier = w < 1024 ? "adaptive" : "full";
  return `${tier}-${layout}`;
}

export interface HeroMotionStateReport {
  mode: MotionMode;
  layout: HeroWordmarkLayout;
  phase: "idle" | "playing" | "resolved" | "interrupted";
  progress: number;
}

interface HeroMotionControllerProps {
  scopeRef: React.RefObject<HTMLElement | null>;
  forcedMode?: MotionMode | "auto";
  replayTrigger?: number;
  scrubProgress?: number | null;
  onStateChange?: (report: HeroMotionStateReport) => void;
}

/**
 * Single coordinated GSAP controller for:
 * 1. Entrance timeline (MOT-01 pantograph + MOT-02 portrait + staggered editorial)
 * 2. Desktop 2.5D pointer depth (gsap.quickTo on independent depthLayer wrappers)
 * 3. Tactile Explore Work magnetic CTA + contextual VIEW pill
 * 4. Prepared ScrollTrigger registration for future MOT-03 Aperture Descent
 */
export function HeroMotionController({
  scopeRef,
  forcedMode = "auto",
  replayTrigger = 0,
  scrubProgress = null,
  onStateChange,
}: HeroMotionControllerProps) {
  const prefersReduced = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );
  const viewportBucket = useSyncExternalStore(
    subscribeViewportBucket,
    getViewportBucketSnapshot,
    () => "full-horizontal"
  );

  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const hasPlayedAutoRef = useRef(false);
  const onStateChangeRef = useRef(onStateChange);
  const scrubProgressRef = useRef(scrubProgress);

  useEffect(() => {
    onStateChangeRef.current = onStateChange;
  }, [onStateChange]);

  useEffect(() => {
    scrubProgressRef.current = scrubProgress;
  }, [scrubProgress]);

  const isAdaptiveBucket = viewportBucket.startsWith("adaptive");
  const layout: HeroWordmarkLayout = viewportBucket.endsWith("folded")
    ? "folded"
    : "horizontal";

  const computedMode: MotionMode =
    forcedMode !== "auto"
      ? forcedMode
      : resolveMotionMode({
          prefersReducedMotion: prefersReduced,
          viewportWidth: isAdaptiveBucket ? 390 : 1440,
          coarsePointer:
            typeof window !== "undefined"
              ? window.matchMedia("(pointer: coarse)").matches
              : false,
        });

  useEffect(() => {
    const root = scopeRef.current;
    if (!root) return;

    // Prepare ScrollTrigger cleanly without eager MorphSVG/Flip/DrawSVG imports
    ensureScrollTriggerRegistered();

    const ctx = gsap.context(() => {
      const svg = root.querySelector<SVGSVGElement>(
        `svg[data-wordmark-layout="${layout}"]`
      );
      if (!svg) return;

      const model =
        layout === "horizontal"
          ? HERO_WORDMARK_HORIZONTAL
          : HERO_WORDMARK_FOLDED;

      const m02Rest = svg.querySelector<SVGGElement>('[data-m02-rest="true"]');
      const activeGroup = svg.querySelector<SVGGElement>(
        '[data-wordmark-active="true"]'
      );
      const rMorphPath = svg.querySelector<SVGPathElement>(
        '[data-r-morph-path="true"]'
      );
      const hardikGroup = svg.querySelector<SVGGElement>(
        '[data-emerging-group="hardik"]'
      );
      const ranaGroup = svg.querySelector<SVGGElement>(
        '[data-emerging-group="rana"]'
      );
      const hardikRect = svg.querySelector<SVGRectElement>(
        '[data-aperture-rect="hardik"]'
      );
      const ranaRect = svg.querySelector<SVGRectElement>(
        '[data-aperture-rect="rana"]'
      );

      const instanceEls = new Map<string, SVGGElement>();
      for (const inst of model.instances) {
        const el = svg.querySelector<SVGGElement>(
          `[data-instance-id="${inst.instanceId}"]`
        );
        if (el) instanceEls.set(inst.instanceId, el);
      }

      const portraitImg = root.querySelector<HTMLElement>(
        '[data-hero-portrait-img="true"]'
      );
      const editorialItems = Array.from(
        root.querySelectorAll<HTMLElement>(
          '[data-hero-role="true"], [data-hero-meta="true"], [data-hero-statement="true"]'
        )
      );
      const actionItems = Array.from(
        root.querySelectorAll<HTMLElement>('[data-hero-action-item="true"]')
      );
      const indexHeading = root.querySelector<HTMLElement>(
        '[data-hero-index-heading="true"]'
      );
      const indexItems = Array.from(
        root.querySelectorAll<HTMLElement>('[data-hero-index-item="true"]')
      );

      const applyExpansionFrame = (e: number) => {
        const frame = computeWordmarkExpansionFrame(model, e);
        for (const inst of model.instances) {
          const el = instanceEls.get(inst.instanceId);
          const pos = frame.positions[inst.instanceId];
          if (el && pos) {
            el.setAttribute("transform", `translate(${pos.x}, ${pos.y})`);
          }
        }
        if (rMorphPath) {
          rMorphPath.setAttribute(
            "d",
            HERO_M02_REST.buildRPath(frame.rMorphProgress)
          );
        }
        if (hardikGroup) {
          hardikGroup.style.opacity = frame.emergingOpacity.toFixed(3);
        }
        if (ranaGroup) {
          ranaGroup.style.opacity = frame.emergingOpacity.toFixed(3);
        }
        if (hardikRect) {
          hardikRect.setAttribute("x", String(frame.hardikAperture.x));
          hardikRect.setAttribute("y", String(frame.hardikAperture.y));
          hardikRect.setAttribute("width", String(frame.hardikAperture.width));
          hardikRect.setAttribute(
            "height",
            String(frame.hardikAperture.height)
          );
        }
        if (ranaRect) {
          ranaRect.setAttribute("x", String(frame.ranaAperture.x));
          ranaRect.setAttribute("y", String(frame.ranaAperture.y));
          ranaRect.setAttribute("width", String(frame.ranaAperture.width));
          ranaRect.setAttribute("height", String(frame.ranaAperture.height));
        }
      };

      const applyResolvedFinalState = () => {
        if (m02Rest) m02Rest.style.display = "none";
        if (activeGroup) activeGroup.style.display = "block";
        applyExpansionFrame(1);
        if (hardikRect) {
          hardikRect.setAttribute("x", "0");
          hardikRect.setAttribute("y", "-4");
          hardikRect.setAttribute("width", String(model.totalWidth));
          hardikRect.setAttribute("height", String(model.totalHeight + 8));
        }
        if (ranaRect) {
          ranaRect.setAttribute("x", "0");
          ranaRect.setAttribute("y", "-4");
          ranaRect.setAttribute("width", String(model.totalWidth));
          ranaRect.setAttribute("height", String(model.totalHeight + 8));
        }
        if (portraitImg) {
          gsap.set(portraitImg, { opacity: 1, scale: 1, x: 0, y: 0 });
        }
        for (const el of [
          ...editorialItems,
          ...actionItems,
          ...(indexHeading ? [indexHeading] : []),
          ...indexItems,
        ]) {
          gsap.set(el, { opacity: 1, y: 0 });
        }
      };

      const isExplicitReplay = replayTrigger > 0;
      const initialScrub = scrubProgressRef.current;
      const isScrubbing = initialScrub !== null && initialScrub !== undefined;
      const hasHash =
        typeof window !== "undefined" && window.location.hash.length > 1;
      const seenInSession =
        typeof window !== "undefined" &&
        window.sessionStorage.getItem(SESSION_INTRO_KEY) === "1";

      const shouldSkipAutoIntro =
        !isExplicitReplay &&
        !isScrubbing &&
        (computedMode === "reduced" ||
          hasHash ||
          (seenInSession && !hasPlayedAutoRef.current));

      if (typeof document !== "undefined") {
        document.documentElement.removeAttribute("data-hero-intro-pending");
      }

      if (computedMode === "reduced" || shouldSkipAutoIntro) {
        applyResolvedFinalState();
        onStateChangeRef.current?.({
          mode: computedMode,
          layout,
          phase: "resolved",
          progress: 1,
        });
      } else {
        if (!isScrubbing && typeof window !== "undefined") {
          window.sessionStorage.setItem(SESSION_INTRO_KEY, "1");
          hasPlayedAutoRef.current = true;
        }

        const timing =
          computedMode === "adaptive"
            ? HERO_TIMING_MOBILE
            : HERO_TIMING_DESKTOP;
        const isAdaptive = computedMode === "adaptive";

        if (m02Rest) m02Rest.style.display = "block";
        if (activeGroup) activeGroup.style.display = "none";
        applyExpansionFrame(0);

        if (portraitImg) {
          gsap.set(portraitImg, {
            opacity: 0,
            scale: isAdaptive ? 1.015 : 1.035,
            x: 0,
            y: isAdaptive ? 4 : 8,
          });
        }
        gsap.set(editorialItems, { opacity: 0, y: isAdaptive ? 8 : 12 });
        gsap.set(actionItems, { opacity: 0, y: isAdaptive ? 8 : 10 });
        if (indexHeading) gsap.set(indexHeading, { opacity: 0, y: 8 });
        gsap.set(indexItems, { opacity: 0, y: isAdaptive ? 8 : 10 });

        const expansionProxy = { e: 0 };

        const tl = gsap.timeline({
          paused: isScrubbing,
          onUpdate: () => {
            const p = tl.progress();
            if (m02Rest && activeGroup) {
              const atRest = tl.time() < timing.m02HoldEnd && p === 0;
              m02Rest.style.display = atRest ? "block" : "none";
              activeGroup.style.display = atRest ? "none" : "block";
            }
            onStateChangeRef.current?.({
              mode: computedMode,
              layout,
              phase: p >= 1 ? "resolved" : "playing",
              progress: p,
            });
          },
          onComplete: () => {
            applyResolvedFinalState();
            onStateChangeRef.current?.({
              mode: computedMode,
              layout,
              phase: "resolved",
              progress: 1,
            });
          },
        });

        // 1. Synchronized S0 -> S1 handoff
        tl.call(
          () => {
            if (m02Rest) m02Rest.style.display = "none";
            if (activeGroup) activeGroup.style.display = "block";
          },
          [],
          timing.m02HoldEnd
        );

        // 2. Single continuous pantograph expansion (linear proxy drives weighted curves)
        tl.to(
          expansionProxy,
          {
            e: 1,
            duration: timing.expansionEnd - timing.expansionStart,
            ease: "none",
            onUpdate: () => {
              applyExpansionFrame(expansionProxy.e);
            },
          },
          timing.expansionStart
        );

        // 3. MOT-02 Cinematic P06 Portrait Emergence from Darkness (preserved)
        if (portraitImg) {
          tl.to(
            portraitImg,
            {
              opacity: 1,
              scale: 1,
              y: 0,
              duration: timing.portraitEnd - timing.portraitStart,
              ease: "power2.out",
            },
            timing.portraitStart
          );
        }

        // 4. Staggered Editorial Typography, Actions & Mechanical Project Index
        if (editorialItems.length > 0) {
          tl.to(
            editorialItems,
            {
              opacity: 1,
              y: 0,
              duration: 0.36,
              stagger: 0.055,
              ease: "power2.out",
            },
            timing.supportTypeStart
          );
        }

        if (actionItems.length > 0) {
          tl.to(
            actionItems,
            {
              opacity: 1,
              y: 0,
              duration: 0.32,
              stagger: 0.05,
              ease: "power2.out",
            },
            timing.actionsStart
          );
        }

        if (indexHeading) {
          tl.to(
            indexHeading,
            {
              opacity: 1,
              y: 0,
              duration: 0.28,
              ease: "power2.out",
            },
            timing.supportTypeStart + 0.08
          );
        }

        if (indexItems.length > 0) {
          tl.to(
            indexItems,
            {
              opacity: 1,
              y: 0,
              duration: 0.32,
              stagger: 0.06,
              ease: "power2.out",
            },
            timing.supportTypeStart + 0.14
          );
        }

        timelineRef.current = tl;

        if (isScrubbing && initialScrub !== null) {
          tl.progress(Math.max(0, Math.min(1, initialScrub)));
        }
      }

      // MOT-03 Aperture Descent (scroll-linked exit into project exhibitions, native scroll preserved)
      if (
        computedMode !== "reduced" &&
        (scrubProgressRef.current === null ||
          scrubProgressRef.current === undefined)
      ) {
        const portraitScroll = root.querySelector<HTMLElement>(
          '[data-scroll-layer="portrait"]'
        );
        const wordmarkScroll = root.querySelector<HTMLElement>(
          '[data-scroll-layer="wordmark"]'
        );
        const isAdaptiveScroll = computedMode === "adaptive";
        if (portraitScroll || wordmarkScroll) {
          const descentTl = gsap.timeline({
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom top",
              scrub: isAdaptiveScroll ? 0.15 : 0.25,
            },
          });
          if (portraitScroll) {
            descentTl.to(
              portraitScroll,
              {
                scale: isAdaptiveScroll ? 0.96 : 0.94,
                opacity: 0.35,
                y: isAdaptiveScroll ? -24 : -50,
                ease: "none",
              },
              0
            );
          }
          if (wordmarkScroll) {
            descentTl.to(
              wordmarkScroll,
              {
                scale: isAdaptiveScroll ? 0.96 : 0.92,
                y: isAdaptiveScroll ? -16 : -32,
                ease: "none",
              },
              0
            );
          }
        }
      }

      // Desktop-only fine-pointer interactive layer (2.5D depth, magnetic CTA, contextual pill)
      const isFinePointer =
        typeof window !== "undefined" &&
        window.matchMedia("(hover: hover) and (pointer: fine)").matches;

      const cleanups: Array<() => void> = [];

      if (computedMode === "full" && isFinePointer) {
        const portraitDepth = root.querySelector<HTMLElement>(
          '[data-depth-layer="portrait"]'
        );
        const wordmarkDepth = root.querySelector<HTMLElement>(
          '[data-depth-layer="wordmark"]'
        );
        const magneticTarget = root.querySelector<HTMLElement>(
          '[data-magnetic-target="explore"]'
        );
        const magneticInner = root.querySelector<HTMLElement>(
          '[data-magnetic-inner="explore"]'
        );
        const pillEl = root.querySelector<HTMLElement>(
          '[data-contextual-pill="true"]'
        );

        const pX = portraitDepth
          ? gsap.quickTo(portraitDepth, "x", {
              duration: 0.55,
              ease: "power3.out",
            })
          : null;
        const pY = portraitDepth
          ? gsap.quickTo(portraitDepth, "y", {
              duration: 0.55,
              ease: "power3.out",
            })
          : null;
        const wX = wordmarkDepth
          ? gsap.quickTo(wordmarkDepth, "x", {
              duration: 0.55,
              ease: "power3.out",
            })
          : null;

        const onHeroMove = (event: PointerEvent) => {
          if (timelineRef.current?.isActive()) return;
          const rect = root.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return;
          const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
          const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
          pX?.(Math.max(-1, Math.min(1, nx)) * 8);
          pY?.(Math.max(-1, Math.min(1, ny)) * 5);
          wX?.(Math.max(-1, Math.min(1, nx)) * -4);
        };

        const onHeroLeave = () => {
          pX?.(0);
          pY?.(0);
          wX?.(0);
        };

        root.addEventListener("pointermove", onHeroMove);
        root.addEventListener("pointerleave", onHeroLeave);
        cleanups.push(() => {
          root.removeEventListener("pointermove", onHeroMove);
          root.removeEventListener("pointerleave", onHeroLeave);
        });

        // Magnetic Explore Work inner visual element (stationary <a> hit target)
        if (magneticTarget && magneticInner) {
          const mX = gsap.quickTo(magneticInner, "x", {
            duration: 0.35,
            ease: "power3.out",
          });
          const mY = gsap.quickTo(magneticInner, "y", {
            duration: 0.35,
            ease: "power3.out",
          });

          const onMagMove = (event: PointerEvent) => {
            const rect = magneticTarget.getBoundingClientRect();
            const dx = ((event.clientX - rect.left) / rect.width - 0.5) * 2 * 6;
            const dy = ((event.clientY - rect.top) / rect.height - 0.5) * 2 * 6;
            mX(Math.max(-6, Math.min(6, dx)));
            mY(Math.max(-6, Math.min(6, dy)));
          };
          const onMagLeave = () => {
            mX(0);
            mY(0);
          };
          magneticTarget.addEventListener("pointermove", onMagMove);
          magneticTarget.addEventListener("pointerleave", onMagLeave);
          cleanups.push(() => {
            magneticTarget.removeEventListener("pointermove", onMagMove);
            magneticTarget.removeEventListener("pointerleave", onMagLeave);
          });
        }

        // Restrained contextual VIEW pill on Project Index rows
        if (pillEl) {
          const pillX = gsap.quickTo(pillEl, "x", {
            duration: 0.22,
            ease: "power3.out",
          });
          const pillY = gsap.quickTo(pillEl, "y", {
            duration: 0.22,
            ease: "power3.out",
          });

          const pillTargets = Array.from(
            root.querySelectorAll<HTMLElement>("[data-pointer-pill-label]")
          );
          for (const target of pillTargets) {
            const onEnter = (event: PointerEvent) => {
              gsap.set(pillEl, {
                x: event.clientX + 16,
                y: event.clientY - 14,
              });
              gsap.to(pillEl, {
                opacity: 1,
                scale: 1,
                duration: 0.16,
                ease: "power2.out",
                overwrite: "auto",
              });
            };
            const onMove = (event: PointerEvent) => {
              pillX(event.clientX + 16);
              pillY(event.clientY - 14);
            };
            const onLeave = () => {
              gsap.to(pillEl, {
                opacity: 0,
                scale: 0.92,
                duration: 0.14,
                ease: "power2.in",
                overwrite: "auto",
              });
            };
            target.addEventListener("pointerenter", onEnter);
            target.addEventListener("pointermove", onMove);
            target.addEventListener("pointerleave", onLeave);
            cleanups.push(() => {
              target.removeEventListener("pointerenter", onEnter);
              target.removeEventListener("pointermove", onMove);
              target.removeEventListener("pointerleave", onLeave);
            });
          }
        }
      }

      return () => {
        for (const fn of cleanups) fn();
        timelineRef.current?.kill();
        timelineRef.current = null;
      };
    }, root);

    return () => {
      ctx.revert();
    };
  }, [computedMode, layout, replayTrigger, scopeRef]);

  useEffect(() => {
    const tl = timelineRef.current;
    if (!tl || scrubProgress === null || scrubProgress === undefined) return;
    tl.pause();
    tl.progress(Math.max(0, Math.min(1, scrubProgress)));
  }, [scrubProgress]);

  useEffect(() => {
    if (scrubProgress !== null && scrubProgress !== undefined) return;
    const interrupt = () => {
      const tl = timelineRef.current;
      if (tl && tl.isActive()) {
        tl.progress(1);
        onStateChangeRef.current?.({
          mode: computedMode,
          layout,
          phase: "interrupted",
          progress: 1,
        });
      }
    };
    window.addEventListener("wheel", interrupt, { passive: true, once: true });
    window.addEventListener("touchstart", interrupt, {
      passive: true,
      once: true,
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Tab" || e.key === "Escape" || e.key === "Enter") {
        interrupt();
      }
    };
    window.addEventListener("keydown", onKey, { once: true });
    return () => {
      window.removeEventListener("wheel", interrupt);
      window.removeEventListener("touchstart", interrupt);
      window.removeEventListener("keydown", onKey);
    };
  }, [computedMode, layout, replayTrigger, scrubProgress]);

  return null;
}
