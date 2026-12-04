"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let scrollTriggerRegistered = false;

/**
 * Register GSAP ScrollTrigger on the client without eagerly importing
 * MorphSVGPlugin, Flip, or DrawSVGPlugin into entry bundles.
 */
export function ensureScrollTriggerRegistered(): void {
  if (typeof window === "undefined" || scrollTriggerRegistered) {
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  scrollTriggerRegistered = true;
}

export { gsap, ScrollTrigger };
