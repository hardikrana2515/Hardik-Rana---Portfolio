import { M02_SOURCE } from "@/lib/m02-geometry";
import { H01_SPEC, R01_SPEC, R02_SPEC } from "@/lib/hr-glyphs";

export type MotionExperimentId = "MOTEXP-01" | "MOTEXP-02" | "MOTEXP-03";
export type ReleaseTimingId = "A-simultaneous" | "B-delayed" | "C-early";
export type LabEasingId = "linear" | "precision" | "cinema" | "mechanical";
export type CounterRenderMode = "painted" | "transparent";

export const SPINE_STATES = {
  S0: {
    id: "S0",
    label: "Authoritative Rest (DEC-03 State A)",
    hX: 73,
    rX: 134,
    rInnerX: 31,
  },
  S1: {
    id: "S1",
    label: "Transformable Fused Geometry (DEC-01)",
    hX: 73,
    rX: 134,
    rInnerX: 31,
  },
  S2: {
    id: "S2",
    label: "Independent H01 & R02 (36u separation)",
    hX: 44,
    rX: 163,
    rInnerX: 22,
  },
} as const;

/**
 * Normalized R01 outer path with matching command topology to R02:
 * replaces `L31 64 V116` with `L31 64 H31 V116`.
 */
export const R01_NORMALIZED_OUTER =
  "M0 0 H49 Q94 0 94 38 Q94 63 67 73 L98 116 H71 L31 64 H31 V116 H0 Z";

export const R02_TARGET_OUTER = R02_SPEC.outerPath;

/**
 * Compute R inner-stem coordinate x(p) in [31, 22] for normalized progress p in [0, 1].
 */
export function computeRInnerStemX(rProgress: number): number {
  const clamped = Math.max(0, Math.min(1, rProgress));
  return Number((31 - 9 * clamped).toFixed(3));
}

/**
 * Build controlled-coordinate R outer path for progress rProgress in [0, 1].
 * Only the lower inner-stem x coordinate (31 -> 22) changes; bowl, counter, and leg remain invariant.
 */
export function buildInterpolatedROuterPath(rProgress: number): string {
  const x = computeRInnerStemX(rProgress);
  return `M0 0 H49 Q94 0 94 38 Q94 63 67 73 L98 116 H71 L31 64 H${x} V116 H0 Z`;
}

export function buildInterpolatedRCompoundPath(rProgress: number): string {
  return `${buildInterpolatedROuterPath(rProgress)} ${R01_SPEC.counterPathCCW}`;
}

/**
 * Map overall timeline progress p in [0, 1] to R01->R02 refinement progress [0, 1].
 */
export function mapReleaseTimingToRProgress(
  p: number,
  timing: ReleaseTimingId
): number {
  const clamped = Math.max(0, Math.min(1, p));
  if (timing === "A-simultaneous") {
    return clamped;
  }
  if (timing === "B-delayed") {
    if (clamped <= 0.2) return 0;
    if (clamped >= 0.85) return 1;
    return (clamped - 0.2) / 0.65;
  }
  // C-early: completes before separation finishes
  if (clamped >= 0.65) return 1;
  return clamped / 0.65;
}

export function getGsapEaseName(easing: LabEasingId): string {
  switch (easing) {
    case "linear":
      return "none";
    case "precision":
      return "power2.out"; // 1 - (1 - t)^3
    case "cinema":
      return "power2.inOut"; // cubic in-out
    case "mechanical":
      return "power3.inOut"; // quartic in-out
  }
}

export const DIAGNOSTIC_DURATIONS_MS = [450, 650, 900] as const;

export const PRESERVED_CONSTANTS = {
  m02ViewBox: M02_SOURCE.viewBox,
  h01Path: H01_SPEC.ivoryPath,
  brassCrossbar: H01_SPEC.crossbar,
  rCounterCW: R01_SPEC.counterPathCW,
} as const;
