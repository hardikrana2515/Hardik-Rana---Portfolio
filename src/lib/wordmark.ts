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

export type CompositionDirectionId = "WM01" | "WM02" | "WM03";

export interface PlacedWordmarkInstance extends WordmarkSlot {
  glyph: WordmarkGlyphDef;
  x: number;
  y: number;
  gapBefore: number;
}

export interface WordmarkComposition {
  id: string;
  direction: CompositionDirectionId;
  title: string;
  iVariant: "I01" | "I02";
  letterGap: number;
  wordGap: number;
  totalInkWidth: number;
  totalWidth: number;
  capHeight: number;
  viewBox: string;
  firstNameWidth: number;
  surnameWidth: number;
  instances: PlacedWordmarkInstance[];
}

export function buildWordmarkComposition(params: {
  direction: CompositionDirectionId;
  title: string;
  iVariant: "I01" | "I02";
  letterGap: number;
  wordGap: number;
}): WordmarkComposition {
  const slots = getWordmarkSlots(params.iVariant);
  let cursorX = 0;
  let totalInkWidth = 0;
  let firstNameEnd = 0;
  let surnameStart = 0;

  const instances: PlacedWordmarkInstance[] = slots.map((slot, index) => {
    const glyph = APPROVED_GLYPH_REGISTRY[slot.glyphId];
    let gapBefore = 0;
    if (index > 0) {
      const prev = slots[index - 1];
      gapBefore = prev.word !== slot.word ? params.wordGap : params.letterGap;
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
