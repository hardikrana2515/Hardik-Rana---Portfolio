"use client";

import type { PreviewAsset } from "@/lib/preview-media";
import { LaptopFrame } from "./LaptopFrame";
import styles from "./CombinedDeviceShowcase.module.css";

export interface CombinedDeviceShowcaseProps {
  desktopAsset: PreviewAsset;
  mobileAsset: PreviewAsset;
  devicePrefix: string;
}

/**
 * Unified DV-06 Laptop + Foreground Smartphone Overview Composition
 * Shared 135deg studio lighting, restrained Carbon-Titanium rim, and grounded depth.
 */
export function CombinedDeviceShowcase({
  desktopAsset,
  mobileAsset,
  devicePrefix,
}: CombinedDeviceShowcaseProps) {
  return (
    <div className={styles.comboRoot} data-combined-showcase={devicePrefix}>
      <div className={styles.laptopLayer}>
        <LaptopFrame asset={desktopAsset} deviceId={`${devicePrefix}-laptop`} />
      </div>

      <div
        className={styles.phoneAnchor}
        data-device-frame="mobile"
        data-device-id={`${devicePrefix}-mobile`}
      >
        <div className={styles.phoneOuterRail}>
          <div className={styles.phoneInnerBezel}>
            <div className={styles.phoneSpeakerSlit} aria-hidden="true" />
            <div
              className={styles.phoneScreen}
              style={{
                aspectRatio: `${mobileAsset.width} / ${mobileAsset.height}`,
              }}
            >
              <img
                src={mobileAsset.src}
                alt={mobileAsset.alt}
                width={mobileAsset.width}
                height={mobileAsset.height}
                loading={
                  mobileAsset.loadingPriority === "eager" ? "eager" : "lazy"
                }
                decoding="async"
                className={styles.phoneImg}
                draggable={false}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
