"use client";

import { useEffect, useRef } from "react";
import type { MotionMode } from "@/motion/policy";

export type FieldSectionMode = "hero" | "nuvora" | "talkyy" | "wordloom";

interface EngineeringFieldCanvasProps {
  mode: MotionMode;
  activeSection: FieldSectionMode;
  enabled?: boolean;
}

const SECTION_INDEX: Record<FieldSectionMode, number> = {
  hero: 0,
  nuvora: 1,
  talkyy: 2,
  wordloom: 3,
};

/**
 * The Engineering Field — signature generative Canvas 2D architectural surface.
 * Evolves smoothly across Hero -> Nuvora -> Talkyy -> Wordloom without generic
 * floating dots, pausing when hidden or in Reduced Motion mode.
 */
export function EngineeringFieldCanvas({
  mode,
  activeSection,
  enabled = true,
}: EngineeringFieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const targetSectionRef = useRef(0);

  useEffect(() => {
    targetSectionRef.current = SECTION_INDEX[activeSection];
  }, [activeSection]);

  useEffect(() => {
    if (!enabled || mode === "reduced") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const pointer = { x: -9999, y: -9999, active: false };
    const isFinePointer =
      mode === "full" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener("resize", resize);
    if (isFinePointer) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerleave", onPointerLeave);
    }

    let rafId = 0;
    let currentSection = targetSectionRef.current;
    let time = 0;

    const render = () => {
      if (document.visibilityState !== "visible") {
        rafId = window.requestAnimationFrame(render);
        return;
      }

      time += 0.014;
      currentSection += (targetSectionRef.current - currentSection) * 0.06;

      ctx.clearRect(0, 0, width, height);

      const spacing = width >= 1024 ? 64 : 76;
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;

      const heroWeight = Math.max(0, 1 - Math.abs(currentSection - 0));
      const nuvoraWeight = Math.max(0, 1 - Math.abs(currentSection - 1));
      const talkyyWeight = Math.max(0, 1 - Math.abs(currentSection - 2));
      const wordloomWeight = Math.max(0, 1 - Math.abs(currentSection - 3));

      // Portrait exclusion zone in Hero so #020202 P06 integration remains untouched
      const portraitCx = width * 0.5;
      const portraitCy = height * 0.34;
      const portraitRadius = Math.min(width, height) * 0.34;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          let x = c * spacing;
          let y = r * spacing;

          // Subtle section-specific geometric displacement
          if (nuvoraWeight > 0.02) {
            // Structured token-flow columns
            const colWave = Math.sin(time * 1.4 + c * 0.55) * 4 * nuvoraWeight;
            y += colWave;
          }
          if (talkyyWeight > 0.02) {
            // Opposing paired signal wave
            const dir = r % 2 === 0 ? 1 : -1;
            x += Math.sin(time * 1.6 + r * 0.45) * 5 * dir * talkyyWeight;
          }

          let alpha = 0.14;
          // Exclude P06 focal area during Hero
          if (heroWeight > 0.05) {
            const dxp = x - portraitCx;
            const dyp = y - portraitCy;
            const distP = Math.hypot(dxp, dyp);
            const mask = Math.max(
              0,
              Math.min(
                1,
                (distP - portraitRadius * 0.72) / (portraitRadius * 0.48)
              )
            );
            alpha *= 1 - heroWeight * (1 - mask);
          }

          if (alpha < 0.01) continue;

          // Pointer illumination & subtle deflection
          let brassMix = 0;
          if (pointer.active) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 170 && dist > 0.1) {
              const falloff = 1 - dist / 170;
              brassMix = falloff * falloff;
              x += (dx / dist) * falloff * 5;
              y += (dy / dist) * falloff * 5;
            }
          }

          ctx.strokeStyle =
            brassMix > 0.12
              ? `rgba(199, 166, 107, ${(alpha + brassMix * 0.36).toFixed(3)})`
              : `rgba(118, 121, 111, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;

          // Morph tick geometry by section:
          // Hero: precision cross-ticks | Nuvora: vertical data nodes | Talkyy: opposing signal ticks | Wordloom: editorial baseline rules
          const tickSize = 2.5 + brassMix * 1.5;
          ctx.beginPath();
          if (wordloomWeight > 0.45) {
            ctx.moveTo(x - tickSize * 1.8, y);
            ctx.lineTo(x + tickSize * 1.8, y);
          } else if (nuvoraWeight > 0.45) {
            ctx.moveTo(x, y - tickSize * 1.6);
            ctx.lineTo(x, y + tickSize * 1.6);
          } else {
            ctx.moveTo(x - tickSize, y);
            ctx.lineTo(x + tickSize, y);
            ctx.moveTo(x, y - tickSize);
            ctx.lineTo(x, y + tickSize);
          }
          ctx.stroke();
        }
      }

      // Talkyy active connection arc hint across opposing halves
      if (talkyyWeight > 0.2) {
        ctx.strokeStyle = `rgba(199, 166, 107, ${(0.08 * talkyyWeight).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(width * 0.15, height * 0.5);
        ctx.quadraticCurveTo(
          width * 0.5,
          height * (0.42 + Math.sin(time) * 0.04),
          width * 0.85,
          height * 0.5
        );
        ctx.stroke();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      if (isFinePointer) {
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerleave", onPointerLeave);
      }
    };
  }, [enabled, mode]);

  if (!enabled || mode === "reduced") {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-engineering-field="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1,
        pointerEvents: "none",
      }}
    />
  );
}
