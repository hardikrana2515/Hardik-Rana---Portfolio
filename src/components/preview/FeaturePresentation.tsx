"use client";

import { useState } from "react";
import type { PreviewAsset } from "@/lib/preview-media";
import styles from "./DeviceFrames.module.css";

export interface FeatureFrameProps {
  deviceId: string;
  asset: PreviewAsset;
  badge: string;
  mode?: "exact" | "folio" | "dual-client";
  outgoingAsset?: PreviewAsset | null;
  onInspect: (asset: PreviewAsset, triggerEl: HTMLButtonElement | null) => void;
  className?: string;
  incomingRef?: React.Ref<HTMLDivElement>;
  outgoingRef?: React.Ref<HTMLDivElement>;
}

/**
 * DV-04 — Purpose-Built Feature Presentation
 * Handles analytics, tall account/editor folios, and dual-client captures without aspect distortion.
 */
export function FeaturePresentation({
  deviceId,
  asset,
  badge,
  mode = "exact",
  outgoingAsset,
  onInspect,
  className,
  incomingRef,
  outgoingRef,
}: FeatureFrameProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const isBroken = failedSrc === asset.src;

  const isFolio = mode === "folio";

  return (
    <div
      className={`${styles.deviceSlot} ${className ?? ""}`}
      data-device-frame="feature"
      data-device-id={deviceId}
    >
      <div className={styles.featurePlate}>
        {mode === "dual-client" ? (
          <div className={styles.dualClientBridgeBar}>
            <span>Client A · Sender</span>
            <span className={styles.dualBridgeArrow} aria-hidden="true">
              ⇄ SOCKET.IO + AES-256 ⇄
            </span>
            <span className={styles.dualClientRightLabel}>
              Client B · Receiver
            </span>
          </div>
        ) : (
          <div className={styles.featureHeader}>
            <span className={styles.featureBadge}>{badge}</span>
            <span className={styles.featureDim}>
              {asset.width} × {asset.height}
            </span>
          </div>
        )}

        <div
          className={
            isFolio ? styles.folioScrollViewport : styles.featureViewport
          }
          style={
            isFolio
              ? undefined
              : { aspectRatio: `${asset.width} / ${asset.height}` }
          }
        >
          {outgoingAsset && !isFolio ? (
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

          <div
            ref={incomingRef}
            className={
              isFolio ? styles.folioImageWrap : styles.mediaLayerIncoming
            }
            style={
              isFolio
                ? { aspectRatio: `${asset.width} / ${asset.height}` }
                : undefined
            }
          >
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
                loading="lazy"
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
            <span>{isFolio ? "Full View" : "Inspect"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
