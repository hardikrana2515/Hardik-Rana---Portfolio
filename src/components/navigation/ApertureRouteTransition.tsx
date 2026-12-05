"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import styles from "./ApertureRouteTransition.module.css";

interface TransitionMeta {
  eyebrow: string;
  label: string;
  outDur: number;
  inDur: number;
}

function getTransitionMeta(fromPath: string, toPath: string): TransitionMeta {
  const toWorkMatch = /^\/work\/([^/]+)/.exec(toPath);
  const fromWork = fromPath.startsWith("/work/");

  if (toWorkMatch) {
    const slug = toWorkMatch[1];
    const titles: Record<string, { num: string; name: string }> = {
      nuvora: { num: "01", name: "NUVORA" },
      talkyy: { num: "02", name: "TALKKY" },
      wordloom: { num: "03", name: "WORDLOOM" },
    };
    const info = titles[slug] ?? {
      num: "CASE",
      name: slug.toUpperCase(),
    };
    return {
      eyebrow: fromWork
        ? `CASE EXCHANGE · ${info.num}`
        : `CASE STUDY · ${info.num}`,
      label: info.name,
      outDur: fromWork ? 0.42 : 0.48,
      inDur: fromWork ? 0.48 : 0.55,
    };
  }

  return {
    eyebrow: "RETURNING",
    label: "PORTFOLIO",
    outDur: 0.38,
    inDur: 0.46,
  };
}

/**
 * MOT-06 Cross-Page Aperture Transition.
 * Preserves modified clicks, external links, same-page anchors, browser history,
 * Reduced Motion, and never leaves a blocking overlay.
 */
export function ApertureRouteTransition() {
  const router = useRouter();
  const pathname = usePathname();

  const overlayRef = useRef<HTMLDivElement>(null);
  const topBladeRef = useRef<HTMLDivElement>(null);
  const bottomBladeRef = useRef<HTMLDivElement>(null);
  const seamRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  const isTransitioningRef = useRef(false);
  const pendingPathRef = useRef<string | null>(null);
  const activeMetaRef = useRef<TransitionMeta>({
    eyebrow: "",
    label: "",
    outDur: 0.38,
    inDur: 0.42,
  });
  const failsafeTimerRef = useRef<number | null>(null);

  const [meta, setMeta] = useState<TransitionMeta>({
    eyebrow: "",
    label: "",
    outDur: 0.38,
    inDur: 0.42,
  });

  const openAperture = (inDur: number) => {
    const overlay = overlayRef.current;
    const topBlade = topBladeRef.current;
    const bottomBlade = bottomBladeRef.current;
    const seam = seamRef.current;
    const labelEl = labelRef.current;
    const mainEl = document.getElementById("main-content");

    if (!overlay || !topBlade || !bottomBlade || !seam || !labelEl) {
      isTransitioningRef.current = false;
      return;
    }

    if (failsafeTimerRef.current) {
      window.clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = null;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(overlay, { visibility: "hidden", pointerEvents: "none" });
        if (mainEl) {
          gsap.set(mainEl, { clearProps: "transform,opacity" });
        }
        isTransitioningRef.current = false;
        pendingPathRef.current = null;
      },
    });

    tl.to(labelEl, { opacity: 0, y: -6, duration: 0.14, ease: "power2.in" }, 0)
      .to(
        seam,
        { scaleX: 0, opacity: 0, duration: 0.2, ease: "power2.inOut" },
        0.04
      )
      .to(
        topBlade,
        { yPercent: -102, duration: inDur, ease: "power4.out" },
        0.06
      )
      .to(
        bottomBlade,
        { yPercent: 102, duration: inDur, ease: "power4.out" },
        0.06
      );

    if (mainEl) {
      tl.fromTo(
        mainEl,
        { opacity: 0.35, y: 14, scale: 1.012 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: inDur + 0.08,
          ease: "power3.out",
        },
        0.08
      );
    }
  };

  // Detect route completion when pathname changes; hold briefly behind closed
  // curtain so scroll restoration settles before the aperture opens.
  useEffect(() => {
    if (!isTransitioningRef.current) return;
    if (
      pendingPathRef.current &&
      pathname === pendingPathRef.current.split("#")[0]
    ) {
      const openTimer = window.setTimeout(() => {
        openAperture(activeMetaRef.current.inDur);
      }, 160);
      return () => window.clearTimeout(openTimer);
    }
  }, [pathname]);

  // Global delegated click listener preserving modified clicks, anchors, external links
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }

      const target = e.target as Element | null;
      const anchor = target?.closest<HTMLAnchorElement>("a[href]");
      if (!anchor) return;
      if (anchor.hasAttribute("download")) return;
      if (anchor.target && anchor.target !== "_self") return;

      const rawHref = anchor.getAttribute("href");
      if (
        !rawHref ||
        rawHref.startsWith("#") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:")
      ) {
        return;
      }

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;
      // Same pathname (hash-only change) -> let native browser scroll handle it
      if (url.pathname === pathname) return;

      if (isTransitioningRef.current) {
        e.preventDefault();
        return;
      }

      e.preventDefault();
      isTransitioningRef.current = true;
      const destHref = `${url.pathname}${url.search}${url.hash}`;
      pendingPathRef.current = url.pathname;

      const nextMeta = getTransitionMeta(pathname, url.pathname);
      activeMetaRef.current = nextMeta;
      setMeta(nextMeta);

      const overlay = overlayRef.current;
      const topBlade = topBladeRef.current;
      const bottomBlade = bottomBladeRef.current;
      const seam = seamRef.current;
      const labelEl = labelRef.current;
      const mainEl = document.getElementById("main-content");

      if (!overlay || !topBlade || !bottomBlade || !seam || !labelEl) {
        isTransitioningRef.current = false;
        router.push(destHref);
        return;
      }

      // Failsafe so overlay can never remain stuck
      failsafeTimerRef.current = window.setTimeout(() => {
        if (isTransitioningRef.current) {
          openAperture(nextMeta.inDur);
        }
      }, 1400);

      gsap.set(overlay, { visibility: "visible", pointerEvents: "auto" });
      gsap.set(topBlade, { yPercent: -102 });
      gsap.set(bottomBlade, { yPercent: 102 });
      gsap.set(seam, { scaleX: 0, opacity: 1 });
      gsap.set(labelEl, { opacity: 0, y: 8 });

      const tl = gsap.timeline({
        onComplete: () => {
          router.push(destHref);
        },
      });

      if (mainEl) {
        tl.to(
          mainEl,
          {
            opacity: 0.45,
            scale: 0.988,
            duration: nextMeta.outDur,
            ease: "power2.in",
          },
          0
        );
      }

      tl.to(
        topBlade,
        { yPercent: 0, duration: nextMeta.outDur, ease: "power3.inOut" },
        0
      )
        .to(
          bottomBlade,
          { yPercent: 0, duration: nextMeta.outDur, ease: "power3.inOut" },
          0
        )
        .to(
          seam,
          { scaleX: 1, duration: nextMeta.outDur * 0.85, ease: "power3.out" },
          nextMeta.outDur * 0.25
        )
        .to(
          labelEl,
          { opacity: 1, y: 0, duration: 0.2, ease: "power2.out" },
          nextMeta.outDur * 0.45
        );
    };

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      if (failsafeTimerRef.current) {
        window.clearTimeout(failsafeTimerRef.current);
      }
    };
  }, [pathname, router]);

  return (
    <div
      ref={overlayRef}
      className={styles.apertureOverlay}
      aria-hidden="true"
      data-aperture-transition="true"
    >
      <div ref={topBladeRef} className={styles.bladeTop} />
      <div ref={bottomBladeRef} className={styles.bladeBottom} />
      <div ref={seamRef} className={styles.brassSeam} />
      <div ref={labelRef} className={styles.centerCue}>
        <span className={styles.cueEyebrow}>{meta.eyebrow}</span>
        <span className={styles.cueLabel}>{meta.label}</span>
      </div>
    </div>
  );
}
