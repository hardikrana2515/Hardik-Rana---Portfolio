"use client";

import { useState } from "react";
import type { PreviewAsset } from "@/lib/preview-media";
import styles from "./DeviceFrames.module.css";

export interface BrowserFrameProps {
  deviceId: string;
  asset: PreviewAsset;
  outgoingAsset?: PreviewAsset | null;
  urlHint?: string;
  onInspect: (asset: PreviewAsset, triggerEl: HTMLButtonElement | null) => void;
  className?: string;
  incomingRef?: React.Ref<HTMLDivElement>;
  outgoingRef?: React.Ref<HTMLDivElement>;
}

/**
 * DV-01 — Precision Desktop / Browser Frame
 * Engineered with a thin machined Carbon-Brass enclosure and exact screenshot aspect-ratio fitting.
 */
export function BrowserFrame({
  deviceId,
  asset,
  outgoingAsset,
  urlHint,
  onInspect,
  className,
  incomingRef,
  outgoingRef,
}: BrowserFrameProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const isBroken = failedSrc === asset.src;

  return (
    <div
      className={`${styles.deviceSlot} ${className ?? ""}`}
      data-device-frame="desktop"
      data-device-id={deviceId}
    >
      <div className={styles.browserShell}>
        <div className={styles.browserInner}>
          <div className={styles.browserChrome}>
            <span className={styles.chromeDots} aria-hidden="true">
              <span className={styles.chromeDotActive} />
              <span className={styles.chromeDot} />
              <span className={styles.chromeDot} />
            </span>
            <span className={styles.chromeUrl}>{urlHint ?? asset.caption}</span>
          </div>

          <div
            className={styles.browserViewport}
            style={{ aspectRatio: `${asset.width} / ${asset.height}` }}
          >
            {outgoingAsset ? (
              <div
                ref={outgoingRef}
                className={styles.mediaLayerOutgoing}
                aria-hidden="true"
              >
                <img
                  src={outgoingAsset.src}
                  alt=""
                  width={outgoingAsset.width}
                  height={outgoingAsset.height}
                  className={styles.mediaImg}
                  draggable={false}
                />
              </div>
            ) : null}

            <div ref={incomingRef} className={styles.mediaLayerIncoming}>
              {isBroken ? (
                <div
                  className={styles.mediaFallback}
                  role="img"
                  aria-label={asset.alt}
                >
                  <span>Preview unavailable</span>
                  <span>{asset.caption}</span>
                </div>
              ) : (
                <img
                  src={asset.src}
                  alt={asset.alt}
                  width={asset.width}
                  height={asset.height}
                  loading={asset.loadingPriority === "eager" ? "eager" : "lazy"}
                  decoding="async"
                  className={styles.mediaImg}
                  draggable={false}
                  onError={() => setFailedSrc(asset.src)}
                />
              )}
            </div>

            <button
              type="button"
              className={styles.inspectBtn}
              aria-label={`Inspect ${asset.caption} full size`}
              onClick={(e) => onInspect(asset, e.currentTarget)}
            >
              <span aria-hidden="true">⤢</span>
              <span>Inspect</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
