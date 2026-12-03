import { describe, expect, it } from "vitest";
import {
  GLYPH_SYSTEM,
  H01_SPEC,
  H02_SPEC,
  M02_RECONSTRUCTION,
  R01_SPEC,
  R02_SPEC,
} from "@/lib/hr-glyphs";

describe("PRT-01B.1 H and R glyph specifications", () => {
  it("preserves exact M02 coordinate system and transforms", () => {
    expect(GLYPH_SYSTEM.capHeight).toBe(116);
    expect(GLYPH_SYSTEM.stemWidth).toBe(22);
    expect(M02_RECONSTRUCTION.hTransform).toBe("translate(73, 37)");
    expect(M02_RECONSTRUCTION.rTransform).toBe("translate(134, 37)");
    expect(M02_RECONSTRUCTION.sharedSpineBoundsInM02).toEqual({
      x: 134,
      y: 37,
      width: 22,
      height: 116,
    });
  });

  it("distinguishes H01 source crossbar (22) from H02 optical crossbar (20)", () => {
    expect(H01_SPEC.crossbar).toEqual({ x: 22, y: 46, width: 39, height: 22 });
    expect(H02_SPEC.crossbar).toEqual({ x: 22, y: 47, width: 39, height: 20 });
  });

  it("provides both painted CW and transparent CCW compound paths for R01 and R02", () => {
    expect(R01_SPEC.outerPath).toContain("L31 64 V116 H0");
    expect(R02_SPEC.outerPath).toContain("L31 64 H22 V116 H0");
    expect(R01_SPEC.compoundPath).toContain(R01_SPEC.counterPathCCW);
    expect(R02_SPEC.compoundPath).toContain(R02_SPEC.counterPathCCW);
  });
});
