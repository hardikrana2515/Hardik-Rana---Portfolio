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
import type {
  EnvironmentTelemetry,
  EnvironmentTreatmentId,
  EnvironmentTuningParams,
} from "@/motion/environment/types";
import type { MotionMode } from "@/motion/policy";
import styles from "./ReactiveEnvironment.module.css";

interface ReactiveEnvironmentProps {
  mode: MotionMode;
  treatment: EnvironmentTreatmentId;
  tuning: EnvironmentTuningParams;
  onTelemetryRef?: React.MutableRefObject<EnvironmentTelemetry | null>;
  onRendererReady?: (handle: ReactiveRendererHandle | null) => void;
}

/**
 * Shared native WebGL2 interactive background environment.
 * Owns single canvas and single rAF loop; falls back cleanly to CSS Carbon
 * when Reduced Motion is active, WebGL2 is unavailable, or treatment is "off".
 */
export function ReactiveEnvironment({
  mode,
  treatment,
  tuning,
  onTelemetryRef,
  onRendererReady,
}: ReactiveEnvironmentProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<ReactiveRendererHandle | null>(null);
  const pointerRef = useRef<PointerControllerHandle | null>(null);

  const initialTreatmentRef = useRef(treatment);
  const initialTuningRef = useRef(tuning);

  useEffect(() => {
    initialTreatmentRef.current = treatment;
    initialTuningRef.current = tuning;
  }, [treatment, tuning]);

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
      quality: initialTuningRef.current.quality,
    });

    const renderer = createReactiveEnvironmentRenderer({
      canvas,
      treatment: initialTreatmentRef.current,
      tuning: initialTuningRef.current,
      policy,
      getChapterTarget: measureContinuousChapterValue,
      onTelemetry: (t) => {
        if (onTelemetryRef) onTelemetryRef.current = t;
      },
    });
    rendererRef.current = renderer;
    onRendererReady?.(renderer);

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
      onRendererReady?.(null);
    };
  }, [mode, onRendererReady, onTelemetryRef]);

  useEffect(() => {
    const renderer = rendererRef.current;
    const pointerCtrl = pointerRef.current;
    if (!renderer || !pointerCtrl) return;

    const isFinePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    const policy = resolveEnvironmentPolicy({
      mode,
      isFinePointer,
      quality: tuning.quality,
    });

    renderer.updateConfig({ treatment, tuning, policy });
    pointerCtrl.updateOptions({
      allowPointer: policy.allowPointerDeformation,
      allowScrollImpulse: policy.allowTouchScrollImpulse,
    });
  }, [mode, treatment, tuning]);

  if (mode === "reduced") {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      className={styles.canvas}
      aria-hidden="true"
      data-reactive-environment="true"
      data-treatment={treatment}
      style={{ display: treatment === "off" ? "none" : "block" }}
    />
  );
}
