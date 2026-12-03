"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import {
  ensureGsapCoreRegistered,
  gsap,
  inspectGsapPlugins,
  type GsapPluginAvailability,
} from "@/motion/gsap-client";
import { resolveMotionMode, type MotionMode } from "@/motion/policy";

gsap.registerPlugin(useGSAP);

export function MotionSmokeProbe() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const indicatorRef = useRef<HTMLSpanElement | null>(null);
  const [motionMode, setMotionMode] = useState<MotionMode>("reduced");
  const [plugins, setPlugins] = useState<GsapPluginAvailability | null>(null);

  useGSAP(
    () => {
      ensureGsapCoreRegistered();
      setPlugins(inspectGsapPlugins());

      const mm = gsap.matchMedia();

      mm.add(
        {
          reduceMotion: "(prefers-reduced-motion: reduce)",
          isDesktop: "(min-width: 1024px)",
        },
        (context) => {
          const conditions = context.conditions as {
            reduceMotion?: boolean;
            isDesktop?: boolean;
          };

          const resolved = resolveMotionMode({
            prefersReducedMotion: Boolean(conditions.reduceMotion),
            viewportWidth: window.innerWidth,
            coarsePointer: window.matchMedia("(pointer: coarse)").matches,
          });
          setMotionMode(resolved);

          if (!indicatorRef.current) return;

          if (resolved === "reduced") {
            gsap.set(indicatorRef.current, { opacity: 1, x: 0 });
            return;
          }

          gsap.fromTo(
            indicatorRef.current,
            { opacity: 0.4, x: -4 },
            { opacity: 1, x: 0, duration: 0.25, ease: "power2.out" }
          );
        }
      );

      return () => {
        mm.revert();
      };
    },
    { scope: containerRef }
  );

  return (
    <section
      ref={containerRef}
      aria-labelledby="motion-probe-heading"
      data-testid="motion-smoke-probe"
      data-motion-mode={motionMode}
    >
      <h2 id="motion-probe-heading">GSAP Foundation Probe</h2>
      <p>
        <span ref={indicatorRef} data-testid="motion-indicator">
          Mode: <code>{motionMode}</code>
        </span>
      </p>
      {plugins ? (
        <ul data-testid="gsap-plugin-status">
          <li>GSAP: {plugins.gsapVersion}</li>
          <li>
            ScrollTrigger: {plugins.scrollTrigger ? "available" : "missing"}
          </li>
          <li>MorphSVGPlugin: {plugins.morphSVG ? "available" : "missing"}</li>
          <li>Flip: {plugins.flip ? "available" : "missing"}</li>
          <li>DrawSVGPlugin: {plugins.drawSVG ? "available" : "missing"}</li>
        </ul>
      ) : (
        <p>Initializing client GSAP probe…</p>
      )}
    </section>
  );
}
