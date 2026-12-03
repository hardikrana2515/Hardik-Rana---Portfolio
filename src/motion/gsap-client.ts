"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { Flip } from "gsap/Flip";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";

let coreRegistered = false;

export interface GsapPluginAvailability {
  gsapVersion: string;
  scrollTrigger: boolean;
  morphSVG: boolean;
  flip: boolean;
  drawSVG: boolean;
}

/**
 * Register core GSAP plugins safely on the client only.
 * Native scrolling is preserved (no ScrollSmoother or Lenis).
 */
export function ensureGsapCoreRegistered(): void {
  if (typeof window === "undefined" || coreRegistered) {
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  coreRegistered = true;
}

/**
 * Inspect availability of approved GSAP plugins without forcing
 * every plugin into production route bundles prematurely.
 */
export function inspectGsapPlugins(): GsapPluginAvailability {
  return {
    gsapVersion: gsap.version,
    scrollTrigger: Boolean(ScrollTrigger),
    morphSVG: Boolean(MorphSVGPlugin),
    flip: Boolean(Flip),
    drawSVG: Boolean(DrawSVGPlugin),
  };
}

export { gsap, ScrollTrigger };
