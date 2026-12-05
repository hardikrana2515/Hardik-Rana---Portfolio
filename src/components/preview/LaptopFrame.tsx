"use client";

import type { ReactNode } from "react";
import type { PreviewAsset } from "@/lib/preview-media";
import styles from "./LaptopFrame.module.css";

export interface LaptopFrameProps {
  asset?: PreviewAsset;
  aspectRatio?: string;
  children?: ReactNode;
  className?: string;
  deviceId?: string;
}

const KEY_ROWS = [
  // Row 0: Function row (14 keys)
  [0, 38, 76, 114, 152, 190, 228, 266, 304, 342, 380, 418, 456, 494],
  // Row 1: Number row
  [0, 34, 68, 102, 136, 170, 204, 238, 272, 306, 340, 374, 408, 442],
  // Row 2: Top alpha
  [0, 46, 80, 114, 148, 182, 216, 250, 284, 318, 352, 386, 420, 454],
  // Row 3: Home alpha
  [0, 54, 88, 122, 156, 190, 224, 258, 292, 326, 360, 394, 428],
];

/**
 * DV-06 — Precision Machined Laptop Hardware
 * Multi-stop dark anodized chassis with shared 135deg studio rim light,
 * optical bezel housing, hinge barrel, staggered chiclet keybed SVG, and grounded shadow.
 */
export function LaptopFrame({
  asset,
  aspectRatio,
  children,
  className,
  deviceId = "laptop-primary",
}: LaptopFrameProps) {
  const ratio =
    aspectRatio ?? (asset ? `${asset.width} / ${asset.height}` : "16 / 9");

  return (
    <div
      className={`${styles.laptopRoot} ${className ?? ""}`}
      data-device-frame="laptop"
      data-device-id={deviceId}
    >
      <div className={styles.lidShell}>
        <div className={styles.lidGlassBezel}>
          <div className={styles.bezelTop} aria-hidden="true">
            <span className={styles.cameraHousing}>
              <span className={styles.cameraLens} />
            </span>
          </div>

          <div className={styles.screenViewport} style={{ aspectRatio: ratio }}>
            {children ? (
              children
            ) : asset ? (
              <img
                src={asset.src}
                alt={asset.alt}
                width={asset.width}
                height={asset.height}
                loading={asset.loadingPriority === "eager" ? "eager" : "lazy"}
                decoding="async"
                className={styles.screenImg}
                draggable={false}
              />
            ) : null}
          </div>
        </div>
      </div>

      <div className={styles.hingeAssembly} aria-hidden="true" />

      <div className={styles.keyboardDeck} aria-hidden="true">
        <div className={styles.keyboardWell}>
          <svg
            viewBox="0 0 536 112"
            preserveAspectRatio="none"
            className={styles.keyboardSvg}
          >
            {KEY_ROWS.map((cols, rIdx) => {
              const y = 3 + rIdx * 21;
              const h = rIdx === 0 ? 14 : 17;
              return cols.map((x, cIdx) => {
                const nextX = cols[cIdx + 1] ?? 534;
                const w = Math.max(24, nextX - x - 4);
                return (
                  <rect
                    key={`${rIdx}-${cIdx}`}
                    x={x}
                    y={y}
                    width={w}
                    height={h}
                    rx={2}
                    fill="#181917"
                    stroke="rgba(230,224,212,0.08)"
                    strokeWidth="0.8"
                  />
                );
              });
            })}
            {/* Bottom modifier & spacebar row */}
            {[
              { x: 0, w: 34 },
              { x: 38, w: 34 },
              { x: 76, w: 42 },
              { x: 122, w: 204 },
              { x: 330, w: 42 },
              { x: 376, w: 34 },
              { x: 414, w: 38 },
              { x: 456, w: 38 },
              { x: 498, w: 36 },
            ].map((key, idx) => (
              <rect
                key={`b-${idx}`}
                x={key.x}
                y={87}
                width={key.w}
                height={20}
                rx={2}
                fill="#181917"
                stroke="rgba(230,224,212,0.08)"
                strokeWidth="0.8"
              />
            ))}
          </svg>
        </div>
        <div className={styles.trackpad} />
      </div>

      <div className={styles.chassisLip} aria-hidden="true">
        <span className={styles.thumbRecess} />
      </div>
    </div>
  );
}
