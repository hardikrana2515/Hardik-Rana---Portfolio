import { M02_SOURCE } from "@/lib/m02-geometry";
import { H01_SPEC, M02_RECONSTRUCTION, R01_SPEC } from "@/lib/hr-glyphs";

export type DecompositionId =
  "ORIGINAL" | "DEC-01" | "DEC-02" | "DEC-03-A" | "DEC-03-B";

export interface TransformationAnchorMetadata {
  instanceId: string;
  initialGlyphId: string;
  finalGlyphId: string;
  anchorRole: string;
  localToM02Transform: string;
  subpathCount: number;
  winding: string;
  ownsBrassCrossbar: boolean;
  ownsCounter: boolean;
  sharedSpineOverlap: string;
}

/**
 * DEC-02: Non-overlapping single-paint regions in M02 300x190 coordinates.
 * Shared spine (x=134..156) is rendered exactly once.
 */
export const DEC02_REGIONS = {
  hLeftStem: { x: 73, y: 37, width: 22, height: 116 },
  brassCrossbar: { ...M02_SOURCE.crossbar },
  sharedSpine: { x: 134, y: 37, width: 22, height: 116 },
  rBodyNoSpine:
    "M156 37 H183 Q228 37 228 75 Q228 100 201 110 L232 153 H205 L165 101 V153 H156 Z",
  rCounterCW: M02_SOURCE.counterPath,
} as const;

/**
 * DEC-04: Counter transparency topologies in M02 300x190 coordinates.
 */
export const DEC04_COUNTER_MODES = {
  painted: {
    id: "painted",
    label: "Original Painted (#131414)",
    outerPath: M02_SOURCE.outerPath,
    counterPath: M02_SOURCE.counterPath,
  },
  compoundEvenOdd: {
    id: "compound-evenodd",
    label: "Transparent Compound Path (evenodd)",
    compoundPath: `${M02_SOURCE.outerPath} M156 57 V94 H181 Q205 94 205 76 Q205 57 181 57 Z`,
  },
  maskDerivative: {
    id: "mask",
    label: "SVG <mask> Derivative",
    outerPath: M02_SOURCE.outerPath,
    counterPath: M02_SOURCE.counterPath,
  },
} as const;

export const TRANSFORMATION_ANCHORS: TransformationAnchorMetadata[] = [
  {
    instanceId: "H-01",
    initialGlyphId: "H01",
    finalGlyphId: "H01",
    anchorRole: "m02-h (persistent left identity anchor)",
    localToM02Transform: M02_RECONSTRUCTION.hTransform,
    subpathCount: 1,
    winding: "clockwise outer Ivory + separate Brass <rect>",
    ownsBrassCrossbar: true,
    ownsCounter: false,
    sharedSpineOverlap: "x=134..156 (22 units, right stem)",
  },
  {
    instanceId: "R-02",
    initialGlyphId: "R01",
    finalGlyphId: "R02",
    anchorRole: "m02-r (persistent surname R anchor)",
    localToM02Transform: M02_RECONSTRUCTION.rTransform,
    subpathCount: 2,
    winding: "clockwise outer contour + CCW counter (evenodd) or CW painted",
    ownsBrassCrossbar: false,
    ownsCounter: true,
    sharedSpineOverlap:
      "x=134..156 (22 units, upper stem; +9u crotch at y=101..153)",
  },
];

/**
 * Build standalone SVG markup strings for browser-native Canvas raster comparison.
 */
export function buildM02ComparisonSvg(
  variant: "ORIGINAL" | "DEC-01" | "DEC-02"
): string {
  const { viewBox, fills } = M02_SOURCE;
  if (variant === "ORIGINAL") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="300" height="190"><path d="${M02_SOURCE.outerPath}" fill="${fills.ivory}"/><path d="${M02_SOURCE.counterPath}" fill="${fills.canvas}"/><rect x="${M02_SOURCE.crossbar.x}" y="${M02_SOURCE.crossbar.y}" width="${M02_SOURCE.crossbar.width}" height="${M02_SOURCE.crossbar.height}" fill="${fills.brass}"/></svg>`;
  }
  if (variant === "DEC-01") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="300" height="190"><g transform="${M02_RECONSTRUCTION.hTransform}"><path d="${H01_SPEC.ivoryPath}" fill="${fills.ivory}"/></g><g transform="${M02_RECONSTRUCTION.rTransform}"><path d="${R01_SPEC.outerPath}" fill="${fills.ivory}"/><path d="${R01_SPEC.counterPathCW}" fill="${fills.canvas}"/></g><g transform="${M02_RECONSTRUCTION.hTransform}"><rect x="${H01_SPEC.crossbar.x}" y="${H01_SPEC.crossbar.y}" width="${H01_SPEC.crossbar.width}" height="${H01_SPEC.crossbar.height}" fill="${fills.brass}"/></g></svg>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="300" height="190"><rect x="${DEC02_REGIONS.hLeftStem.x}" y="${DEC02_REGIONS.hLeftStem.y}" width="${DEC02_REGIONS.hLeftStem.width}" height="${DEC02_REGIONS.hLeftStem.height}" fill="${fills.ivory}"/><rect x="${DEC02_REGIONS.sharedSpine.x}" y="${DEC02_REGIONS.sharedSpine.y}" width="${DEC02_REGIONS.sharedSpine.width}" height="${DEC02_REGIONS.sharedSpine.height}" fill="${fills.ivory}"/><path d="${DEC02_REGIONS.rBodyNoSpine}" fill="${fills.ivory}"/><path d="${DEC02_REGIONS.rCounterCW}" fill="${fills.canvas}"/><rect x="${DEC02_REGIONS.brassCrossbar.x}" y="${DEC02_REGIONS.brassCrossbar.y}" width="${DEC02_REGIONS.brassCrossbar.width}" height="${DEC02_REGIONS.brassCrossbar.height}" fill="${fills.brass}"/></svg>`;
}
