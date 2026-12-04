import { M02_SOURCE } from "@/lib/m02-geometry";
import { H01_SPEC, M02_RECONSTRUCTION } from "@/lib/hr-glyphs";
import {
  buildInterpolatedRCompoundPath,
  R01_NORMALIZED_OUTER,
  SPINE_STATES,
} from "@/lib/spine-separation";
import {
  FM01_DEFAULT,
  WM04_I01,
  type PlacedWordmarkInstance,
  type WordmarkInstanceId,
} from "@/lib/wordmark";

export type HeroWordmarkLayout = "horizontal" | "folded";

export interface AnchorMotionCoords {
  m02OriginX: number;
  m02OriginY: number;
  hStartX: number;
  hStartY: number;
  hReleaseX: number;
  hReleaseY: number;
  hEndX: number;
  hEndY: number;
  rStartX: number;
  rStartY: number;
  rReleaseX: number;
  rReleaseY: number;
  rEndX: number;
  rEndY: number;
}

export interface HeroWordmarkModel {
  layout: HeroWordmarkLayout;
  id: string;
  viewBox: string;
  totalWidth: number;
  totalHeight: number;
  capHeight: number;
  opticalOffsetPercent: number;
  instances: PlacedWordmarkInstance[];
  anchors: AnchorMotionCoords;
}

const M02_INK_LEFT = SPINE_STATES.S0.hX; // 73
const M02_INK_TOP = M02_RECONSTRUCTION.sharedSpineBoundsInM02.y; // 37
const M02_INK_RIGHT = 232;
const M02_INK_CENTER_X = (M02_INK_LEFT + M02_INK_RIGHT) / 2; // 152.5
const M02_R_OFFSET_X = SPINE_STATES.S0.rX - M02_INK_LEFT; // 61
const SPINE_HALF_SEPARATION = 18;

export function buildHeroWordmarkModel(
  layout: HeroWordmarkLayout
): HeroWordmarkModel {
  const composition = layout === "horizontal" ? WM04_I01 : FM01_DEFAULT;
  const totalWidth = composition.totalWidth;
  const totalHeight =
    layout === "horizontal" ? WM04_I01.capHeight : FM01_DEFAULT.totalHeight;

  const centerX = totalWidth / 2;
  const centerY = totalHeight / 2;

  const hStartX = Number(
    (centerX - (M02_INK_CENTER_X - M02_INK_LEFT)).toFixed(2)
  );
  const hStartY = Number((centerY - composition.capHeight / 2).toFixed(2));
  const rStartX = Number((hStartX + M02_R_OFFSET_X).toFixed(2));
  const rStartY = hStartY;

  const m02OriginX = Number((hStartX - M02_INK_LEFT).toFixed(2));
  const m02OriginY = Number((hStartY - M02_INK_TOP).toFixed(2));

  const hFinal = composition.instances.find((i) => i.instanceId === "H-01")!;
  const rFinal = composition.instances.find((i) => i.instanceId === "R-02")!;

  return {
    layout,
    id: composition.id,
    viewBox: composition.viewBox,
    totalWidth,
    totalHeight,
    capHeight: composition.capHeight,
    opticalOffsetPercent: layout === "horizontal" ? -0.4 : 0,
    instances: composition.instances,
    anchors: {
      m02OriginX,
      m02OriginY,
      hStartX,
      hStartY,
      hReleaseX: Number((hStartX - SPINE_HALF_SEPARATION).toFixed(2)),
      hReleaseY: hStartY,
      hEndX: hFinal.x,
      hEndY: hFinal.y,
      rStartX,
      rStartY,
      rReleaseX: Number((rStartX + SPINE_HALF_SEPARATION).toFixed(2)),
      rReleaseY: rStartY,
      rEndX: rFinal.x,
      rEndY: rFinal.y,
    },
  };
}

export const HERO_WORDMARK_HORIZONTAL = buildHeroWordmarkModel("horizontal");
export const HERO_WORDMARK_FOLDED = buildHeroWordmarkModel("folded");

export const EMERGING_INSTANCE_IDS: WordmarkInstanceId[] = [
  "A-01",
  "R-01",
  "D-01",
  "I-01",
  "K-01",
  "A-02",
  "N-01",
  "A-03",
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function smoothstep(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

export interface ApertureRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WordmarkExpansionFrame {
  hPos: { x: number; y: number };
  rPos: { x: number; y: number };
  rMorphProgress: number;
  emergingOpacity: number;
  hardikAperture: ApertureRect;
  ranaAperture: ApertureRect;
  positions: Record<WordmarkInstanceId, { x: number; y: number }>;
}

/**
 * Pure pantograph geometry solver for unified HR -> HARDIK RANA expansion.
 * Driven by a single normalized expansion parameter e in [0, 1] so all 10
 * letterforms expand proportionally as one continuous architectural event.
 */
export function computeWordmarkExpansionFrame(
  model: HeroWordmarkModel,
  expansion: number
): WordmarkExpansionFrame {
  const e = clamp01(expansion);
  const { anchors, layout } = model;

  // Weighted anchor separation (smooth acceleration/deceleration)
  const eAnchor = easeInOutCubic(e);
  // Spacing opens ahead of final anchor lock so emerging letters maintain clearance
  const eSpacing = easeOutCubic(e);

  const hPos = {
    x: Number(lerp(anchors.hStartX, anchors.hEndX, eAnchor).toFixed(2)),
    y: Number(lerp(anchors.hStartY, anchors.hEndY, eAnchor).toFixed(2)),
  };
  const rPos = {
    x: Number(lerp(anchors.rStartX, anchors.rEndX, eAnchor).toFixed(2)),
    y: Number(lerp(anchors.rStartY, anchors.rEndY, eAnchor).toFixed(2)),
  };

  // Delayed R01 -> R02 lower-stem refinement inside the continuous expansion
  const rMorphProgress = smoothstep((e - 0.1) / 0.72);

  // Independent visibility progression: letters emerge only once spatial clearance > 90%
  const emergingOpacity = smoothstep((e - 0.32) / 0.4);

  const hardikCompression = lerp(0.76, 1, eSpacing);
  const ranaCompression = lerp(0.78, 1, eSpacing);

  const positions = {} as Record<WordmarkInstanceId, { x: number; y: number }>;
  for (const inst of model.instances) {
    if (inst.instanceId === "H-01") {
      positions[inst.instanceId] = hPos;
    } else if (inst.instanceId === "R-02") {
      positions[inst.instanceId] = rPos;
    } else if (inst.word === "HARDIK") {
      positions[inst.instanceId] = {
        x: Number(
          (hPos.x + (inst.x - anchors.hEndX) * hardikCompression).toFixed(2)
        ),
        y: hPos.y,
      };
    } else {
      positions[inst.instanceId] = {
        x: Number(
          (rPos.x + (inst.x - anchors.rEndX) * ranaCompression).toFixed(2)
        ),
        y: rPos.y,
      };
    }
  }

  const hardikLeft = hPos.x + 76;
  const hardikWidth =
    layout === "horizontal"
      ? Math.max(0, rPos.x - hardikLeft - 10)
      : Math.max(0, 520 * e);

  const ranaLeft = rPos.x + 92;
  const ranaWidth = Math.max(0, 420 * e);

  return {
    hPos,
    rPos,
    rMorphProgress,
    emergingOpacity,
    hardikAperture: {
      x: Number(hardikLeft.toFixed(2)),
      y: Number((hPos.y - 4).toFixed(2)),
      width: Number(hardikWidth.toFixed(2)),
      height: 124,
    },
    ranaAperture: {
      x: Number(ranaLeft.toFixed(2)),
      y: Number((rPos.y - 4).toFixed(2)),
      width: Number(ranaWidth.toFixed(2)),
      height: 124,
    },
    positions,
  };
}

export const HERO_M02_REST = {
  outerPath: M02_SOURCE.outerPath,
  counterPath: M02_SOURCE.counterPath,
  crossbar: M02_SOURCE.crossbar,
  fills: M02_SOURCE.fills,
  h01Path: H01_SPEC.ivoryPath,
  h01Crossbar: H01_SPEC.crossbar,
  r01NormalizedOuter: R01_NORMALIZED_OUTER,
  buildRPath: buildInterpolatedRCompoundPath,
} as const;

/**
 * Approved master timing contracts (seconds).
 * Desktop Full Cinematic: 1.65s total.
 * Mobile Adaptive Cinematic: 1.20s total.
 */
export const HERO_TIMING_DESKTOP = {
  totalSec: 1.65,
  m02HoldEnd: 0.18,
  expansionStart: 0.18,
  expansionEnd: 1.38,
  portraitStart: 0.25,
  portraitEnd: 1.45,
  supportTypeStart: 1.05,
  supportTypeEnd: 1.55,
  actionsStart: 1.25,
  actionsEnd: 1.65,
} as const;

export const HERO_TIMING_MOBILE = {
  totalSec: 1.2,
  m02HoldEnd: 0.14,
  expansionStart: 0.14,
  expansionEnd: 0.94,
  portraitStart: 0.18,
  portraitEnd: 1.05,
  supportTypeStart: 0.75,
  supportTypeEnd: 1.08,
  actionsStart: 0.9,
  actionsEnd: 1.2,
} as const;
