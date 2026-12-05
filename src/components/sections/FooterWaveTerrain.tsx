"use client";

import { useEffect, useRef } from "react";
import type { MotionMode } from "@/motion/policy";
import styles from "./HomepageSections.module.css";

interface FooterWaveTerrainProps {
  mode: MotionMode;
}

/**
 * Procedural 3D perspective square-grid wave terrain in muted metallic Brass (#8D7955).
 * Transparent background, uniform stroke color & thickness, smooth interpolated curves,
 * no pointer bulge, offscreen/hidden suspension, and Reduced Motion static fallback.
 */
export function FooterWaveTerrain({ mode }: FooterWaveTerrainProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId: number | null = null;
    let isVisible = true;
    let time = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (t: number) => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (w <= 0 || h <= 0) return;

      ctx.clearRect(0, 0, w, h);

      const isCompact = w < 768;
      const cols = isCompact ? 56 : 90;
      const rows = isCompact ? 36 : 52;
      const cellSize = 11; // Identical world-space spacing along X and Z
      const subSamples = 2; // Smooth curve interpolation along each grid line

      const fov = w * 0.65;
      const horizonY = h * 0.12;
      const camHeight = 46;
      const zOffset = 26;

      const project = (gx: number, gz: number) => {
        const wx = (gx - cols / 2) * cellSize;
        const wz = gz * cellSize + zOffset;

        const yDisp =
          5.5 * Math.sin(gx * 0.24 + gz * 0.18 - t * 0.75) +
          3.8 * Math.cos(gx * 0.14 - gz * 0.26 - t * 0.55);

        const scale = fov / wz;
        return {
          sx: w * 0.5 + wx * scale,
          sy: horizonY + (camHeight - yDisp) * scale,
        };
      };

      ctx.strokeStyle = "#8D7955";
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = 1;
      ctx.beginPath();

      // Horizontal (X-axis) grid lines with smooth sub-sampling
      for (let z = 0; z <= rows; z++) {
        for (let x = 0; x <= cols * subSamples; x++) {
          const gx = x / subSamples;
          const pt = project(gx, z);
          if (x === 0) {
            ctx.moveTo(pt.sx, pt.sy);
          } else {
            ctx.lineTo(pt.sx, pt.sy);
          }
        }
      }

      // Depth (Z-axis) grid lines with smooth sub-sampling
      for (let x = 0; x <= cols; x++) {
        for (let z = 0; z <= rows * subSamples; z++) {
          const gz = z / subSamples;
          const pt = project(x, gz);
          if (z === 0) {
            ctx.moveTo(pt.sx, pt.sy);
          } else {
            ctx.lineTo(pt.sx, pt.sy);
          }
        }
      }

      ctx.stroke();
    };

    resize();

    if (mode === "reduced") {
      drawFrame(0);
      window.addEventListener("resize", resize);
      return () => window.removeEventListener("resize", resize);
    }

    let lastTs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (isVisible && !document.hidden) {
        time += dt;
        drawFrame(time);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);
    window.addEventListener("resize", resize);

    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [mode]);

  return (
    <div className={styles.footerTerrainWrap} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.footerTerrainCanvas} />
    </div>
  );
}
