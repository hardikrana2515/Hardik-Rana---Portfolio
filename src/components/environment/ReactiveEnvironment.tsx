"use client";

import { useEffect, useRef } from "react";
import { measureContinuousChapterValue } from "@/motion/environment/chapter-controller";
import { resolveEnvironmentPolicy } from "@/motion/environment/performance-policy";
import {
  createEnvironmentPointerController,
  type PointerControllerHandle,
} from "@/motion/environment/pointer-controller";
import {
  createReactiveEnvironmentRenderer,
  type ReactiveRendererHandle,
} from "@/motion/environment/renderer";
import type { MotionMode } from "@/motion/policy";
import styles from "./ReactiveEnvironment.module.css";

interface ReactiveEnvironmentProps {
  mode: MotionMode;
}

/**
 * Single production-ready Magnetic Carbon (BG-A) native WebGL2 environment.
 * Falls back cleanly to near-black CSS when Reduced Motion is active or WebGL2 is unavailable.
 */
export function ReactiveEnvironment({ mode }: ReactiveEnvironmentProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<ReactiveRendererHandle | null>(null);
  const pointerRef = useRef<PointerControllerHandle | null>(null);

  useEffect(() => {
    if (mode === "reduced") return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const isFinePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    const policy = resolveEnvironmentPolicy({
      mode,
      isFinePointer,
      quality: "auto",
    });

    const renderer = createReactiveEnvironmentRenderer({
      canvas,
      policy,
      getChapterTarget: measureContinuousChapterValue,
    });
    rendererRef.current = renderer;

    const pointerCtrl = createEnvironmentPointerController(
      {
        onImpulse: (nx, ny, dx, dy) => {
          renderer.injectImpulse(nx, ny, dx, dy);
        },
        onScrollVelocity: (ny, dy) => {
          renderer.injectImpulse(0.5, ny, 0, dy);
        },
      },
      {
        allowPointer: policy.allowPointerDeformation,
        allowScrollImpulse: policy.allowTouchScrollImpulse,
      }
    );
    pointerRef.current = pointerCtrl;

    return () => {
      pointerCtrl.dispose();
      pointerRef.current = null;
      renderer.dispose();
      rendererRef.current = null;
    };
  }, [mode]);

  if (mode === "reduced") {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      className={styles.canvas}
      aria-hidden="true"
      data-reactive-environment="true"
    />
  );
}
