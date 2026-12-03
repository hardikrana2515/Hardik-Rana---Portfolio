import { M02_SOURCE } from "@/lib/m02-geometry";
import { GLYPH_SYSTEM, H01_SPEC, R02_SPEC } from "@/lib/hr-glyphs";
import { A02_SPEC, K02_SPEC, N02_SPEC } from "@/lib/akn-glyphs";
import { D02_SPEC, I01_SPEC, I02_SPEC } from "@/lib/di-glyphs";

export type ApprovedGlyphId =
  "H01" | "A02" | "R02" | "D02" | "I01" | "I02" | "K02" | "N02";

export type WordmarkInstanceId =
  | "H-01"
  | "A-01"
  | "R-01"
  | "D-01"
  | "I-01"
  | "K-01"
  | "R-02"
  | "A-02"
  | "N-01"
  | "A-03";

export interface WordmarkGlyphDef {
  glyphId: ApprovedGlyphId;
  letter: string;
  width: number;
  height: number;
  ivoryPath: string;
  hasCounter: boolean;
  brassCrossbar?: { x: number; y: number; width: number; height: number };
}

export const APPROVED_GLYPH_REGISTRY: Record<
  ApprovedGlyphId,
  WordmarkGlyphDef
> = {
  H01: {
    glyphId: "H01",
    letter: "H",
    width: H01_SPEC.width,
    height: H01_SPEC.height,
    ivoryPath: H01_SPEC.ivoryPath,
    hasCounter: false,
    brassCrossbar: { ...H01_SPEC.crossbar },
  },
  A02: {
    glyphId: "A02",
    letter: "A",
    width: A02_SPEC.width,
    height: A02_SPEC.height,
    ivoryPath: A02_SPEC.path,
    hasCounter: true,
  },
  R02: {
    glyphId: "R02",
    letter: "R",
    width: R02_SPEC.width,
    height: R02_SPEC.height,
    ivoryPath: R02_SPEC.compoundPath,
    hasCounter: true,
  },
  D02: {
    glyphId: "D02",
    letter: "D",
    width: D02_SPEC.width,
    height: D02_SPEC.height,
    ivoryPath: D02_SPEC.path,
    hasCounter: true,
  },
  I01: {
    glyphId: "I01",
    letter: "I",
    width: I01_SPEC.width,
    height: I01_SPEC.height,
    ivoryPath: I01_SPEC.path,
    hasCounter: false,
  },
  I02: {
    glyphId: "I02",
    letter: "I",
    width: I02_SPEC.width,
    height: I02_SPEC.height,
    ivoryPath: I02_SPEC.path,
    hasCounter: false,
  },
  K02: {
    glyphId: "K02",
    letter: "K",
    width: K02_SPEC.width,
    height: K02_SPEC.height,
    ivoryPath: K02_SPEC.path,
    hasCounter: false,
  },
  N02: {
    glyphId: "N02",
    letter: "N",
    width: N02_SPEC.width,
    height: N02_SPEC.height,
    ivoryPath: N02_SPEC.path,
    hasCounter: false,
  },
};

export interface WordmarkSlot {
  instanceId: WordmarkInstanceId;
  word: "HARDIK" | "RANA";
  glyphId: ApprovedGlyphId;
  isOriginalAnchor: boolean;
  anchorRole?: "m02-h" | "m02-r";
}

export function getWordmarkSlots(iVariant: "I01" | "I02"): WordmarkSlot[] {
  return [
    {
      instanceId: "H-01",
      word: "HARDIK",
      glyphId: "H01",
      isOriginalAnchor: true,
      anchorRole: "m02-h",
    },
    {
      instanceId: "A-01",
      word: "HARDIK",
      glyphId: "A02",
      isOriginalAnchor: false,
    },
    {
      instanceId: "R-01",
      word: "HARDIK",
      glyphId: "R02",
      isOriginalAnchor: false,
    },
    {
      instanceId: "D-01",
      word: "HARDIK",
      glyphId: "D02",
      isOriginalAnchor: false,
    },
    {
      instanceId: "I-01",
      word: "HARDIK",
      glyphId: iVariant,
      isOriginalAnchor: false,
    },
    {
      instanceId: "K-01",
      word: "HARDIK",
      glyphId: "K02",
      isOriginalAnchor: false,
    },
    {
      instanceId: "R-02",
      word: "RANA",
      glyphId: "R02",
      isOriginalAnchor: true,
      anchorRole: "m02-r",
    },
    {
      instanceId: "A-02",
      word: "RANA",
      glyphId: "A02",
      isOriginalAnchor: false,
    },
    {
      instanceId: "N-01",
      word: "RANA",
      glyphId: "N02",
      isOriginalAnchor: false,
    },
    {
      instanceId: "A-03",
      word: "RANA",
      glyphId: "A02",
      isOriginalAnchor: false,
    },
  ];
}

export type CompositionDirectionId = "WM01" | "WM02" | "WM03" | "WM04";

export type PairKey =
  "H-A" | "A-R" | "R-D" | "D-I" | "I-K" | "K-R" | "R-A" | "A-N" | "N-A";

export interface PlacedWordmarkInstance extends WordmarkSlot {
  glyph: WordmarkGlyphDef;
  x: number;
  y: number;
  gapBefore: number;
  pairKey?: PairKey;
}

export interface WordmarkComposition {
  id: string;
  direction: CompositionDirectionId;
  title: string;
  iVariant: "I01" | "I02";
  letterGap: number;
  wordGap: number;
  pairGaps?: Record<PairKey, number>;
  totalInkWidth: number;
  totalWidth: number;
  capHeight: number;
  viewBox: string;
  firstNameWidth: number;
  surnameWidth: number;
  instances: PlacedWordmarkInstance[];
}

const SLOT_PAIR_KEYS: (PairKey | undefined)[] = [
  undefined,
  "H-A",
  "A-R",
  "R-D",
  "D-I",
  "I-K",
  "K-R",
  "R-A",
  "A-N",
  "N-A",
];

export function buildWordmarkComposition(params: {
  direction: CompositionDirectionId;
  title: string;
  iVariant: "I01" | "I02";
  letterGap: number;
  wordGap: number;
  pairGaps?: Record<PairKey, number>;
}): WordmarkComposition {
  const slots = getWordmarkSlots(params.iVariant);
  let cursorX = 0;
  let totalInkWidth = 0;
  let firstNameEnd = 0;
  let surnameStart = 0;

  const instances: PlacedWordmarkInstance[] = slots.map((slot, index) => {
    const glyph = APPROVED_GLYPH_REGISTRY[slot.glyphId];
    let gapBefore = 0;
    const pairKey = SLOT_PAIR_KEYS[index];
    if (index > 0) {
      const prev = slots[index - 1];
      if (params.pairGaps && pairKey) {
        gapBefore = params.pairGaps[pairKey];
      } else {
        gapBefore = prev.word !== slot.word ? params.wordGap : params.letterGap;
      }
      cursorX += gapBefore;
    }
    const x = cursorX;
    if (slot.instanceId === "K-01") {
      firstNameEnd = x + glyph.width;
    }
    if (slot.instanceId === "R-02") {
      surnameStart = x;
    }
    cursorX += glyph.width;
    totalInkWidth += glyph.width;

    return {
      ...slot,
      glyph,
      x,
      y: 0,
      gapBefore,
      pairKey,
    };
  });

  const totalWidth = cursorX;

  return {
    id: `${params.direction}-${params.iVariant}`,
    direction: params.direction,
    title: params.title,
    iVariant: params.iVariant,
    letterGap: params.letterGap,
    wordGap: params.wordGap,
    pairGaps: params.pairGaps,
    totalInkWidth,
    totalWidth,
    capHeight: GLYPH_SYSTEM.capHeight,
    viewBox: `0 0 ${totalWidth} ${GLYPH_SYSTEM.capHeight}`,
    firstNameWidth: firstNameEnd,
    surnameWidth: totalWidth - surnameStart,
    instances,
  };
}

export const WORDMARK_SPECIMENS: WordmarkComposition[] = [
  buildWordmarkComposition({
    direction: "WM01",
    title: "WM01 — Balanced Architectural",
    iVariant: "I01",
    letterGap: 14,
    wordGap: 40,
  }),
  buildWordmarkComposition({
    direction: "WM01",
    title: "WM01 — Balanced Architectural",
    iVariant: "I02",
    letterGap: 14,
    wordGap: 40,
  }),
  buildWordmarkComposition({
    direction: "WM02",
    title: "WM02 — Compact Monumental",
    iVariant: "I01",
    letterGap: 8,
    wordGap: 28,
  }),
  buildWordmarkComposition({
    direction: "WM02",
    title: "WM02 — Compact Monumental",
    iVariant: "I02",
    letterGap: 8,
    wordGap: 28,
  }),
  buildWordmarkComposition({
    direction: "WM03",
    title: "WM03 — Expanded Editorial",
    iVariant: "I01",
    letterGap: 23,
    wordGap: 56,
  }),
  buildWordmarkComposition({
    direction: "WM03",
    title: "WM03 — Expanded Editorial",
    iVariant: "I02",
    letterGap: 23,
    wordGap: 56,
  }),
];

export const WORDMARK_FILLS = M02_SOURCE.fills;

export const WM04_INITIAL_GAPS: Record<PairKey, number> = {
  "H-A": 11,
  "A-R": 10,
  "R-D": 12,
  "D-I": 10,
  "I-K": 12,
  "K-R": 43,
  "R-A": 10,
  "A-N": 11,
  "N-A": 10,
};

export const WM04_REFINED_GAPS: Record<PairKey, number> = {
  "H-A": 11,
  "A-R": 9,
  "R-D": 12,
  "D-I": 10,
  "I-K": 13,
  "K-R": 43,
  "R-A": 8,
  "A-N": 10,
  "N-A": 10,
};

export interface PairAnalysisEntry {
  pair: PairKey;
  wm01Gap: number;
  wm02Gap: number;
  wm03Gap: number;
  wm04InitialGap: number;
  wm04RefinedGap: number;
  justification: string;
}

export const WM04_PAIR_ANALYSIS: PairAnalysisEntry[] = [
  {
    pair: "H-A",
    wm01Gap: 14,
    wm02Gap: 8,
    wm03Gap: 23,
    wm04InitialGap: 11,
    wm04RefinedGap: 11,
    justification:
      "H vertical edge meets A's 72.8deg left diagonal; 11 units prevents baseline foot crowding while controlling upper void.",
  },
  {
    pair: "A-R",
    wm01Gap: 14,
    wm02Gap: 8,
    wm03Gap: 23,
    wm04InitialGap: 10,
    wm04RefinedGap: 9,
    justification:
      "Tightened -1 from 10 to 9 to compensate for A's upper-right triangular void against R's vertical stem.",
  },
  {
    pair: "R-D",
    wm01Gap: 14,
    wm02Gap: 8,
    wm03Gap: 23,
    wm04InitialGap: 12,
    wm04RefinedGap: 12,
    justification:
      "12 units preserves crisp baseline clearance between R's flared leg (x=98) and D's vertical stem (16 units at upper bowl).",
  },
  {
    pair: "D-I",
    wm01Gap: 14,
    wm02Gap: 8,
    wm03Gap: 23,
    wm04InitialGap: 10,
    wm04RefinedGap: 10,
    justification:
      "D's curved shoulder opens top/bottom negative space, allowing 10 units at apex without isolating I01.",
  },
  {
    pair: "I-K",
    wm01Gap: 14,
    wm02Gap: 8,
    wm03Gap: 23,
    wm04InitialGap: 12,
    wm04RefinedGap: 13,
    justification:
      "Increased +1 from 12 to 13 because I01 and K02 present parallel vertical stems with zero diagonal relief.",
  },
  {
    pair: "K-R",
    wm01Gap: 40,
    wm02Gap: 28,
    wm03Gap: 56,
    wm04InitialGap: 43,
    wm04RefinedGap: 43,
    justification:
      "43 units from K's lower foot (plus K's rightward aperture) gives unmistakable first-name/surname separation.",
  },
  {
    pair: "R-A",
    wm01Gap: 14,
    wm02Gap: 8,
    wm03Gap: 23,
    wm04InitialGap: 10,
    wm04RefinedGap: 8,
    justification:
      "Tightened -2 from 10 to 8 to close the opposing-diagonal diamond void between R's leg and A's rising left leg.",
  },
  {
    pair: "A-N",
    wm01Gap: 14,
    wm02Gap: 8,
    wm03Gap: 23,
    wm04InitialGap: 11,
    wm04RefinedGap: 10,
    justification:
      "Tightened -1 from 11 to 10 to balance A's right diagonal against N02's 21-unit stem and match N-A.",
  },
  {
    pair: "N-A",
    wm01Gap: 14,
    wm02Gap: 8,
    wm03Gap: 23,
    wm04InitialGap: 10,
    wm04RefinedGap: 10,
    justification:
      "10 units anchors the terminal A cleanly to N's vertical right stem without drifting at the right edge.",
  },
];

export const WM04_I01 = buildWordmarkComposition({
  direction: "WM04",
  title: "WM04 — Optical Monumental",
  iVariant: "I01",
  letterGap: 10,
  wordGap: 43,
  pairGaps: WM04_REFINED_GAPS,
});

export const FOUR_CANDIDATE_COMPOSITIONS: WordmarkComposition[] = [
  WORDMARK_SPECIMENS[0], // WM01-I01
  WORDMARK_SPECIMENS[2], // WM02-I01
  WORDMARK_SPECIMENS[4], // WM03-I01
  WM04_I01,
];

export type FoldedDirectionId = "FM01" | "FM02";

export interface FoldedWordmarkComposition {
  id: string;
  direction: FoldedDirectionId;
  title: string;
  lineGap: number;
  totalWidth: number;
  totalHeight: number;
  capHeight: number;
  firstNameWidth: number;
  surnameWidth: number;
  viewBox: string;
  instances: PlacedWordmarkInstance[];
}

export function buildFoldedWordmark(params: {
  direction: FoldedDirectionId;
  lineGap: number;
  pairGaps?: Record<PairKey, number>;
}): FoldedWordmarkComposition {
  const gaps = params.pairGaps ?? WM04_REFINED_GAPS;
  const horizontal = buildWordmarkComposition({
    direction: "WM04",
    title: "WM04",
    iVariant: "I01",
    letterGap: 10,
    wordGap: 43,
    pairGaps: gaps,
  });

  const firstLine = horizontal.instances.filter((i) => i.word === "HARDIK");
  const secondLineRaw = horizontal.instances.filter((i) => i.word === "RANA");
  const surnameStartX = secondLineRaw[0].x;
  const firstNameWidth = horizontal.firstNameWidth;
  const surnameWidth = horizontal.surnameWidth;

  const secondLineOffsetX =
    params.direction === "FM02"
      ? Math.round((firstNameWidth - surnameWidth) / 2)
      : 0;
  const secondLineY = GLYPH_SYSTEM.capHeight + params.lineGap;

  const instances: PlacedWordmarkInstance[] = [
    ...firstLine,
    ...secondLineRaw.map((inst) => ({
      ...inst,
      x: inst.x - surnameStartX + secondLineOffsetX,
      y: secondLineY,
    })),
  ];

  const totalHeight = GLYPH_SYSTEM.capHeight * 2 + params.lineGap;

  return {
    id: `${params.direction}-GAP${params.lineGap}`,
    direction: params.direction,
    title:
      params.direction === "FM01"
        ? "FM01 — Left-Aligned Editorial"
        : "FM02 — Centered Monumental",
    lineGap: params.lineGap,
    totalWidth: firstNameWidth,
    totalHeight,
    capHeight: GLYPH_SYSTEM.capHeight,
    firstNameWidth,
    surnameWidth,
    viewBox: `0 0 ${firstNameWidth} ${totalHeight}`,
    instances,
  };
}

export const FM01_DEFAULT = buildFoldedWordmark({
  direction: "FM01",
  lineGap: 26,
});

export const FM02_DEFAULT = buildFoldedWordmark({
  direction: "FM02",
  lineGap: 26,
});

export function calculateRenderedCapHeight(
  availableWidthPx: number,
  compositionWidthUnits: number,
  capHeightUnits = GLYPH_SYSTEM.capHeight
): number {
  return (availableWidthPx * capHeightUnits) / compositionWidthUnits;
}

export interface ViewportSpec {
  width: number;
  height: number;
  category: "mobile" | "tablet" | "desktop";
  marginPerSide: number;
  maxContentWidth?: number;
}

export const RUX_VIEWPORT_MATRIX: ViewportSpec[] = [
  { width: 320, height: 568, category: "mobile", marginPerSide: 16 },
  { width: 360, height: 800, category: "mobile", marginPerSide: 16 },
  { width: 390, height: 844, category: "mobile", marginPerSide: 20 },
  { width: 412, height: 915, category: "mobile", marginPerSide: 20 },
  { width: 430, height: 932, category: "mobile", marginPerSide: 20 },
  { width: 768, height: 1024, category: "tablet", marginPerSide: 32 },
  { width: 834, height: 1194, category: "tablet", marginPerSide: 36 },
  { width: 1024, height: 768, category: "tablet", marginPerSide: 48 },
  { width: 1280, height: 720, category: "desktop", marginPerSide: 64 },
  { width: 1366, height: 768, category: "desktop", marginPerSide: 64 },
  { width: 1440, height: 900, category: "desktop", marginPerSide: 64 },
  { width: 1600, height: 1000, category: "desktop", marginPerSide: 80 },
  {
    width: 1920,
    height: 1080,
    category: "desktop",
    marginPerSide: 80,
    maxContentWidth: 1600,
  },
  {
    width: 2560,
    height: 1440,
    category: "desktop",
    marginPerSide: 80,
    maxContentWidth: 1600,
  },
  {
    width: 3440,
    height: 1440,
    category: "desktop",
    marginPerSide: 80,
    maxContentWidth: 1600,
  },
];

export function getAvailableContentWidth(vp: ViewportSpec): number {
  const raw = vp.width - vp.marginPerSide * 2;
  return vp.maxContentWidth ? Math.min(raw, vp.maxContentWidth) : raw;
}
