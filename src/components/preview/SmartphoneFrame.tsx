"use client";

import { useState } from "react";
import type { PreviewAsset } from "@/lib/preview-media";
import styles from "./DeviceFrames.module.css";

export interface SmartphoneFrameProps {
  deviceId: string;
  asset: PreviewAsset;
  outgoingAsset?: PreviewAsset | null;
  onInspect: (asset: PreviewAsset, triggerEl: HTMLButtonElement | null) => void;
  className?: string;
  incomingRef?: React.Ref<HTMLDivElement>;
  outgoingRef?: React.Ref<HTMLDivElement>;
}

/**
 * DV-02 — Precision Smartphone Frame
 * Edge-to-edge screen enclosure without obstructive notches or excessive borders.
 */
export function SmartphoneFrame({
  deviceId,
  asset,
  outgoingAsset,
  onInspect,
  className,
  incomingRef,
  outgoingRef,
}: SmartphoneFrameProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const isBroken = failedSrc === asset.src;

  return (
    <div
      className={`${styles.deviceSlot} ${className ?? ""}`}
      data-device-frame="mobile"
      data-device-id={deviceId}
    >
      <div className={styles.phoneShell}>
        <div className={styles.phoneBezel}>
          <div className={styles.phoneSpeakerSlit} aria-hidden="true" />
          <div
            className={styles.phoneScreen}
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
