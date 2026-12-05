"use client";

import { useEffect, useRef } from "react";
import type { PreviewAsset } from "@/lib/preview-media";
import styles from "./MediaInspector.module.css";

export interface MediaInspectorProps {
  asset: PreviewAsset | null;
  onClose: () => void;
  restoreFocusTo: HTMLElement | null;
}

/**
 * Full-Size Screenshot Inspector Modal
 * Enforces Escape dismissal, focus trapping, and focus restoration to the invoking trigger.
 */
export function MediaInspector({
  asset,
  onClose,
  restoreFocusTo,
}: MediaInspectorProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const restoreFocusRef = useRef(restoreFocusTo);

  useEffect(() => {
    onCloseRef.current = onClose;
    restoreFocusRef.current = restoreFocusTo;
  });

  useEffect(() => {
    if (!asset) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button, [href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown, true);
      const target = restoreFocusRef.current;
      if (target && target.isConnected) {
        target.focus();
      }
    };
  }, [asset]);

  if (!asset) return null;

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="media-inspector-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div ref={dialogRef} className={styles.dialog}>
        <div className={styles.header}>
          <div>
            <p id="media-inspector-title" className={styles.title}>
              {asset.caption}
            </p>
            <p className={styles.meta}>
              {asset.width} × {asset.height}px ·{" "}
              {asset.deviceClass.toUpperCase()} ·{" "}
              {asset.featureClass.toUpperCase()}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close full-size inspector"
          >
            Close [ESC]
          </button>
        </div>

        <div className={styles.canvas}>
          <img
            src={asset.src}
            alt={asset.alt}
            width={asset.width}
            height={asset.height}
            className={styles.fullImg}
          />
        </div>
      </div>
    </div>
  );
}
