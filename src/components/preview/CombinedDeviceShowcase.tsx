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
 * Unified Laptop + Foreground Smartphone Overview Composition
 * Used on dedicated project pages and static/mobile exhibition cards.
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
        <div className={styles.phoneShell}>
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
  );
}
