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

/**
 * DV-05 — Precision Machined Laptop Frame
 * Thin Carbon-Brass display enclosure, hinge, angled keybed deck, and lower chassis lip.
 * Accepts either a single `asset` or custom layered `children` inside the screen viewport
 * so pinned scroll timelines can scrub clip-path transitions inside the persistent hardware.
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
        <div className={styles.bezelTop} aria-hidden="true">
          <span className={styles.cameraLens} />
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

      <div className={styles.hingeBar} aria-hidden="true" />

      <div className={styles.deckPerspective} aria-hidden="true">
        <div className={styles.keyboardDeck}>
          <div className={styles.keybed} />
          <div className={styles.trackpad} />
        </div>
      </div>

      <div className={styles.chassisLip} aria-hidden="true">
        <span className={styles.thumbRecess} />
      </div>
    </div>
  );
}
