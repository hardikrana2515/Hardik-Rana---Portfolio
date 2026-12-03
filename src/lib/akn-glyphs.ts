import { GLYPH_SYSTEM } from "@/lib/hr-glyphs";

export interface CustomGlyphSpec {
  id: "A01" | "A02" | "K01" | "K02" | "N01" | "N02";
  letter: "A" | "K" | "N";
  label: string;
  viewBox: string;
  width: number;
  height: number;
  advanceWidth: number;
  sideBearings: { left: number; right: number };
  /** Single closed path (compound CCW counter included where applicable) */
  path: string;
  subpathCount: number;
  hasCounter: boolean;
  counterBounds?: { width: number; height: number };
  perpendicularDiagonalThickness: string;
  diagonalAnglesDeg: string;
  opticalNotes: string;
}

export const AKN_COORDINATE_SYSTEM = {
  ...GLYPH_SYSTEM,
  horizontalBarRange: "20–22",
} as const;

/**
 * A01: Architectural Foundation (width 100, flat apex 26, legs 20.9-21.9 perp, crossbar 20)
 */
export const A01_SPEC: CustomGlyphSpec = {
  id: "A01",
  letter: "A",
  label: "A01 — Architectural Foundation",
  viewBox: "0 0 100 116",
  width: 100,
  height: 116,
  advanceWidth: 100,
  sideBearings: { left: 0, right: 0 },
  path: "M37 0 H63 L100 116 H77 L68 88 H32 L23 116 H0 Z M50 28 L38 68 H62 Z",
  subpathCount: 2,
  hasCounter: true,
  counterBounds: { width: 24, height: 40 },
  perpendicularDiagonalThickness: "20.89–21.91",
  diagonalAnglesDeg: "72.3°",
  opticalNotes:
    "Flat 26-unit apex, 20-unit crossbar (y=68..88), true transparent CCW triangular counter (y=28..68).",
};

/**
 * A02: Optical Refinement (width 96, tighter stance, 19-unit crossbar for airier counter when repeated 3x)
 */
export const A02_SPEC: CustomGlyphSpec = {
  id: "A02",
  letter: "A",
  label: "A02 — Optical Refinement",
  viewBox: "0 0 96 116",
  width: 96,
  height: 116,
  advanceWidth: 96,
  sideBearings: { left: 0, right: 0 },
  path: "M36 0 H60 L96 116 H74 L66 89 H30 L22 116 H0 Z M48 27 L36 70 H60 Z",
  subpathCount: 2,
  hasCounter: true,
  counterBounds: { width: 24, height: 43 },
  perpendicularDiagonalThickness: "19.46–21.01",
  diagonalAnglesDeg: "72.8°",
  opticalNotes:
    "Slightly narrower 96-unit width (closer to R02 98 / H01 83) and 43-unit tall counter (y=27..70) to prevent heaviness across 3x repetition.",
};

/**
 * K01: Mechanical Foundation (width 92, 22-unit stem, symmetric central junction at y=58)
 */
export const K01_SPEC: CustomGlyphSpec = {
  id: "K01",
  letter: "K",
  label: "K01 — Mechanical Foundation",
  viewBox: "0 0 92 116",
  width: 92,
  height: 116,
  advanceWidth: 92,
  sideBearings: { left: 0, right: 0 },
  path: "M0 0 H22 V54 L64 0 H92 L44 58 L92 116 H64 L22 62 V116 H0 Z",
  subpathCount: 1,
  hasCounter: false,
  perpendicularDiagonalThickness: "21.40 (upper & lower)",
  diagonalAnglesDeg: "52.1°",
  opticalNotes:
    "Symmetric mechanical junction at x=44, y=58; 22-unit vertical stem; 21.40-unit arms matching R02 leg weight.",
};

/**
 * K02: Optical Refinement (width 92, asymmetric optical junction y=52..56, inset top terminal x=90)
 */
export const K02_SPEC: CustomGlyphSpec = {
  id: "K02",
  letter: "K",
  label: "K02 — Optical Refinement",
  viewBox: "0 0 92 116",
  width: 92,
  height: 116,
  advanceWidth: 92,
  sideBearings: { left: 0, right: 0 },
  path: "M0 0 H22 V52 L64 0 H90 L44 56 L92 116 H64 L22 62 V116 H0 Z",
  subpathCount: 1,
  hasCounter: false,
  perpendicularDiagonalThickness: "19.63 (upper) / 20.93–21.86 (lower)",
  diagonalAnglesDeg: "51.1° (upper) / 51.3° (lower)",
  opticalNotes:
    "Asymmetric junction lifted 2 units (y=52..56) and upper terminal inset to x=90 for optical top-to-bottom stability.",
};

/**
 * N01: Structural Foundation (width 94, 22-unit stems, 21.24-unit diagonal)
 */
export const N01_SPEC: CustomGlyphSpec = {
  id: "N01",
  letter: "N",
  label: "N01 — Structural Foundation",
  viewBox: "0 0 94 116",
  width: 94,
  height: 116,
  advanceWidth: 94,
  sideBearings: { left: 0, right: 0 },
  path: "M0 0 H22 L72 77 V0 H94 V116 H72 L22 39 V116 H0 Z",
  subpathCount: 1,
  hasCounter: false,
  perpendicularDiagonalThickness: "21.24",
  diagonalAnglesDeg: "57.0°",
  opticalNotes:
    "Two 22-unit vertical stems bridged by a 21.24-unit diagonal with crisp 50x77 upper/lower negative triangles.",
};

/**
 * N02: Optical Refinement (width 96, 21-unit stems, 20.88-unit diagonal for balanced density vs H01)
 */
export const N02_SPEC: CustomGlyphSpec = {
  id: "N02",
  letter: "N",
  label: "N02 — Optical Refinement",
  viewBox: "0 0 96 116",
  width: 96,
  height: 116,
  advanceWidth: 96,
  sideBearings: { left: 0, right: 0 },
  path: "M0 0 H21 L75 79 V0 H96 V116 H75 L21 37 V116 H0 Z",
  subpathCount: 1,
  hasCounter: false,
  perpendicularDiagonalThickness: "20.88",
  diagonalAnglesDeg: "55.6°",
  opticalNotes:
    "Widened inner counter (54 vs 50) with 21-unit optical stem compensation and 20.88-unit diagonal to match H01 perceived density.",
};

export const AKN_CANDIDATES = [
  A01_SPEC,
  A02_SPEC,
  K01_SPEC,
  K02_SPEC,
  N01_SPEC,
  N02_SPEC,
] as const;
