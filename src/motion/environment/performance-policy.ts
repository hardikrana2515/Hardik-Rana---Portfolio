import type { MotionMode } from "@/motion/policy";
import type { EnvironmentPerformancePolicy, RenderQualityId } from "./types";

/**
 * Resolve rendering density, DPR cap, and interaction policy per RM-1.0.
 */
export function resolveEnvironmentPolicy(params: {
  mode: MotionMode;
  isFinePointer: boolean;
  quality: RenderQualityId;
}): EnvironmentPerformancePolicy {
  const { mode, isFinePointer, quality } = params;

  if (mode === "reduced") {
    return {
      dprCap: 1,
      gridCols: 24,
      gridRows: 14,
      allowPointerDeformation: false,
      allowTouchScrollImpulse: false,
      staticOnly: true,
      idleEnergyThreshold: 0.002,
    };
  }

  const isAdaptive = mode === "adaptive";
  let dprCap = isAdaptive ? 1.25 : 1.75;
  let gridCols = isAdaptive ? 32 : 48;
  let gridRows = isAdaptive ? 20 : 28;

  if (quality === "low") {
    dprCap = 1.0;
    gridCols = 28;
    gridRows = 16;
  } else if (quality === "balanced") {
    dprCap = Math.min(dprCap, 1.35);
    gridCols = 36;
    gridRows = 22;
  } else if (quality === "high" && !isAdaptive) {
    dprCap = 1.75;
    gridCols = 56;
    gridRows = 32;
  }

  return {
    dprCap,
    gridCols,
    gridRows,
    allowPointerDeformation: !isAdaptive && isFinePointer,
    allowTouchScrollImpulse: isAdaptive,
    staticOnly: false,
    idleEnergyThreshold: 0.002,
  };
}
