import { GLYPH_SYSTEM } from "@/lib/hr-glyphs";

export interface DIGlyphSpec {
  id: "D01" | "D02" | "I01" | "I02";
  letter: "D" | "I";
  label: string;
  viewBox: string;
  width: number;
  height: number;
  advanceWidth: number;
  sideBearings: { left: number; right: number };
  path: string;
  subpathCount: number;
  hasCounter: boolean;
  counterBounds?: { width: number; height: number };
  stemThickness: number;
  horizontalBarThickness: number;
  curveThicknessSamples?: {
    topBottomBar: number;
    shoulderT05: number;
    rightApex: number;
  };
  overshoot: string;
  opticalNotes: string;
}

export const DI_COORDINATE_SYSTEM = {
  ...GLYPH_SYSTEM,
  horizontalBarRange: "20–22",
} as const;

/**
 * D01: Architectural Foundation (width 96, 22-unit stem, 20-unit bars, 51x76 CCW counter)
 */
export const D01_SPEC: DIGlyphSpec = {
  id: "D01",
  letter: "D",
  label: "D01 — Architectural Foundation",
  viewBox: "0 0 96 116",
  width: 96,
  height: 116,
  advanceWidth: 96,
  sideBearings: { left: 0, right: 0 },
  path: "M0 0 H48 Q96 0 96 58 Q96 116 48 116 H0 Z M22 20 V96 H47 Q73 96 73 58 Q73 20 47 20 Z",
  subpathCount: 2,
  hasCounter: true,
  counterBounds: { width: 51, height: 76 },
  stemThickness: 22,
  horizontalBarThickness: 20,
  curveThicknessSamples: {
    topBottomBar: 20,
    shoulderT05: 23.05,
    rightApex: 23,
  },
  overshoot: "0 (flat cap y=0 and baseline y=116)",
  opticalNotes:
    "Full-height quadratic Bezier bowl inspired by R02 with G1 tangent continuity at (48,0), (96,58), (48,116) and genuine transparent CCW counter.",
};

/**
 * D02: Optical Refinement (width 94, 49x76 counter matching R02's 49-unit counter width)
 */
export const D02_SPEC: DIGlyphSpec = {
  id: "D02",
  letter: "D",
  label: "D02 — Optical Refinement",
  viewBox: "0 0 94 116",
  width: 94,
  height: 116,
  advanceWidth: 94,
  sideBearings: { left: 0, right: 0 },
  path: "M0 0 H44 Q94 0 94 58 Q94 116 44 116 H0 Z M22 20 V96 H44 Q71 96 71 58 Q71 20 44 20 Z",
  subpathCount: 2,
  hasCounter: true,
  counterBounds: { width: 49, height: 76 },
  stemThickness: 22,
  horizontalBarThickness: 20,
  curveThicknessSamples: {
    topBottomBar: 20,
    shoulderT05: 22.86,
    rightApex: 23,
  },
  overshoot: "0 (flat cap y=0 and baseline y=116)",
  opticalNotes:
    "Trimmer 94-unit width with 49-unit counter matching R02 and smoother shoulder thickness (22.86 vs 23.05).",
};

/**
 * I01: Minimal Architectural Stem (22x116)
 */
export const I01_SPEC: DIGlyphSpec = {
  id: "I01",
  letter: "I",
  label: "I01 — Minimal Architectural Stem",
  viewBox: "0 0 22 116",
  width: 22,
  height: 116,
  advanceWidth: 22,
  sideBearings: { left: 0, right: 0 },
  path: "M0 0 H22 V116 H0 Z",
  subpathCount: 1,
  hasCounter: false,
  stemThickness: 22,
  horizontalBarThickness: 0,
  overshoot: "0",
  opticalNotes:
    "Pure 22x116 vertical stem; minimal 4-vertex topology, narrow silhouette beside D02 and K02.",
};

/**
 * I02: Restrained Terminal Construction (54x116, 22-unit stem, 20-unit bars, 16-unit overhang)
 */
export const I02_SPEC: DIGlyphSpec = {
  id: "I02",
  letter: "I",
  label: "I02 — Restrained Terminal Construction",
  viewBox: "0 0 54 116",
  width: 54,
  height: 116,
  advanceWidth: 54,
  sideBearings: { left: 0, right: 0 },
  path: "M0 0 H54 V20 H38 V96 H54 V116 H0 V96 H16 V20 H0 Z",
  subpathCount: 1,
  hasCounter: false,
  stemThickness: 22,
  horizontalBarThickness: 20,
  overshoot: "0",
  opticalNotes:
    "22-unit central stem with restrained 16-unit horizontal terminals (20 thick, matching R02/D02 horizontal bar weight).",
};

export const DI_CANDIDATES = [D01_SPEC, D02_SPEC, I01_SPEC, I02_SPEC] as const;

export const D_CONTROL_POINTS = [
  { id: "D-outer-top", x: 94, y: 0, kind: "ctrl", label: "Q(94,0)" },
  { id: "D-outer-apex", x: 94, y: 58, kind: "end", label: "(94,58)" },
  { id: "D-outer-bot", x: 94, y: 116, kind: "ctrl", label: "Q(94,116)" },
  { id: "D-in-top", x: 71, y: 20, kind: "ctrl", label: "C(71,20)" },
  { id: "D-in-apex", x: 71, y: 58, kind: "end", label: "(71,58)" },
  { id: "D-in-bot", x: 71, y: 96, kind: "ctrl", label: "C(71,96)" },
] as const;
