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
 * Single coordinated GSAP master timeline controller for MOT-01 & MOT-02.
 * Drives unified pantograph wordmark expansion + cinematic P06 opacity emergence.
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
      const supportEl = root.querySelector<HTMLElement>(
        '[data-hero-support="true"]'
      );
      const actionsEl = root.querySelector<HTMLElement>(
        '[data-hero-actions="true"]'
      );
      const indexEl = root.querySelector<HTMLElement>(
        '[data-hero-index="true"]'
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
        for (const el of [supportEl, actionsEl, indexEl]) {
          if (el) gsap.set(el, { opacity: 1, y: 0 });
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
        return;
      }

      if (!isScrubbing && typeof window !== "undefined") {
        window.sessionStorage.setItem(SESSION_INTRO_KEY, "1");
        hasPlayedAutoRef.current = true;
      }

      const timing =
        computedMode === "adaptive" ? HERO_TIMING_MOBILE : HERO_TIMING_DESKTOP;
      const isAdaptive = computedMode === "adaptive";

      // Initialize S0 (Exact Original M02) and e=0 pantograph state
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
      if (supportEl) {
        gsap.set(supportEl, { opacity: 0, y: isAdaptive ? 10 : 14 });
      }
      if (actionsEl) {
        gsap.set(actionsEl, { opacity: 0, y: isAdaptive ? 8 : 12 });
      }
      if (indexEl) {
        gsap.set(indexEl, { opacity: 0, y: isAdaptive ? 8 : 12 });
      }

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

      // 2. Single continuous pantograph expansion (M02 -> HARDIK RANA)
      tl.to(
        expansionProxy,
        {
          e: 1,
          duration: timing.expansionEnd - timing.expansionStart,
          ease: "power3.inOut",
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

      // 4. Supporting Typography & Actions Resolution
      if (supportEl) {
        tl.to(
          supportEl,
          {
            opacity: 1,
            y: 0,
            duration: timing.supportTypeEnd - timing.supportTypeStart,
            ease: "power2.out",
          },
          timing.supportTypeStart
        );
      }
      if (actionsEl) {
        tl.to(
          actionsEl,
          {
            opacity: 1,
            y: 0,
            duration: timing.actionsEnd - timing.actionsStart,
            ease: "power2.out",
          },
          timing.actionsStart
        );
      }
      if (indexEl) {
        tl.to(
          indexEl,
          {
            opacity: 1,
            y: 0,
            duration: timing.actionsEnd - timing.actionsStart,
            ease: "power2.out",
          },
          timing.actionsStart
        );
      }

      timelineRef.current = tl;

      if (isScrubbing && initialScrub !== null) {
        tl.progress(Math.max(0, Math.min(1, initialScrub)));
      }

      return () => {
        tl.kill();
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
