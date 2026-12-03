import { M02_SOURCE } from "@/lib/m02-geometry";

/**
 * Glyph-local coordinate system derived from M02 (viewBox 0 0 300 190):
 * - Cap line: y_local = 0 (y_M02 = 37)
 * - Baseline: y_local = 116 (y_M02 = 153)
 * - H origin in M02: (73, 37)
 * - R origin in M02: (134, 37)
 */
export const GLYPH_SYSTEM = {
  capHeight: 116,
  stemWidth: 22,
  horizontalBarHeight: 20,
  crossbarHeight: 22,
  hOriginInM02: { x: 73, y: 37 },
  rOriginInM02: { x: 134, y: 37 },
} as const;

export interface HGylphSpec {
  id: "H01" | "H02";
  label: string;
  viewBox: string;
  width: number;
  height: number;
  ivoryPath: string;
  crossbar: { x: number; y: number; width: number; height: number };
  notes: string;
}

export interface RGlyphSpec {
  id: "R01" | "R02";
  label: string;
  viewBox: string;
  width: number;
  height: number;
  outerPath: string;
  /** Clockwise counter path for painted Carbon cutout */
  counterPathCW: string;
  /** Counter-clockwise counter path for genuine transparent compound path */
  counterPathCCW: string;
  /** Combined outer (CW) + counter (CCW) single compound path */
  compoundPath: string;
  notes: string;
}

/**
 * H01: Exact source-derived H from M02 (x=73..156, y=37..153 -> local 83x116).
 */
export const H01_SPEC: HGylphSpec = {
  id: "H01",
  label: "H01 — Source-Derived H",
  viewBox: "0 0 83 116",
  width: 83,
  height: 116,
  ivoryPath: "M0 0 H22 V46 H61 V0 H83 V116 H61 V68 H22 V116 H0 Z",
  crossbar: { x: 22, y: 46, width: 39, height: 22 },
  notes:
    "Exact M02 geometry: 22-unit stems, 39x22 Brass crossbar centered at y=57 (1-unit optical lift above 58).",
};

/**
 * H02: Optical refinement testing a 20-unit crossbar (y=47..67) to match R's 20-unit top bar.
 */
export const H02_SPEC: HGylphSpec = {
  id: "H02",
  label: "H02 — Optical Crossbar Refinement",
  viewBox: "0 0 83 116",
  width: 83,
  height: 116,
  ivoryPath: "M0 0 H22 V47 H61 V0 H83 V116 H61 V67 H22 V116 H0 Z",
  crossbar: { x: 22, y: 47, width: 39, height: 20 },
  notes:
    "Crossbar height reduced from 22 to 20 (y=47..67, center y=57) to match R top bar thickness; reduces center mass slightly.",
};

const R01_OUTER =
  "M0 0 H49 Q94 0 94 38 Q94 63 67 73 L98 116 H71 L31 64 V116 H0 Z";
const R_COUNTER_CW = "M22 20 H47 Q71 20 71 39 Q71 57 47 57 H22 Z";
const R_COUNTER_CCW = "M22 20 V57 H47 Q71 57 71 39 Q71 20 47 20 Z";

/**
 * R01: Exact source-derived R from M02 (x=134..232, y=37..153 -> local 98x116).
 */
export const R01_SPEC: RGlyphSpec = {
  id: "R01",
  label: "R01 — Source-Derived R",
  viewBox: "0 0 98 116",
  width: 98,
  height: 116,
  outerPath: R01_OUTER,
  counterPathCW: R_COUNTER_CW,
  counterPathCCW: R_COUNTER_CCW,
  compoundPath: `${R01_OUTER} ${R_COUNTER_CCW}`,
  notes:
    "Exact M02 geometry: preserves the 9-unit lower crotch extension (x=22..31, y=64..116) which makes the lower stem 31 units wide.",
};

const R02_OUTER =
  "M0 0 H49 Q94 0 94 38 Q94 63 67 73 L98 116 H71 L31 64 H22 V116 H0 Z";

/**
 * R02: Optical refinement returning the lower stem to a uniform 22-unit width (H22 V116)
 * while preserving the exact outer bowl, counter, and diagonal leg stroke weight.
 */
export const R02_SPEC: RGlyphSpec = {
  id: "R02",
  label: "R02 — Uniform-Stem Optical Refinement",
  viewBox: "0 0 98 116",
  width: 98,
  height: 116,
  outerPath: R02_OUTER,
  counterPathCW: R_COUNTER_CW,
  counterPathCCW: R_COUNTER_CCW,
  compoundPath: `${R02_OUTER} ${R_COUNTER_CCW}`,
  notes:
    "Replaces L31 64 V116 with L31 64 H22 V116 so the vertical stem remains 22 units wide top-to-bottom while preserving leg weight and bowl silhouette.",
};

export const M02_RECONSTRUCTION = {
  viewBox: M02_SOURCE.viewBox,
  hTransform: `translate(${GLYPH_SYSTEM.hOriginInM02.x}, ${GLYPH_SYSTEM.hOriginInM02.y})`,
  rTransform: `translate(${GLYPH_SYSTEM.rOriginInM02.x}, ${GLYPH_SYSTEM.rOriginInM02.y})`,
  sharedSpineBoundsInM02: { x: 134, y: 37, width: 22, height: 116 },
} as const;
