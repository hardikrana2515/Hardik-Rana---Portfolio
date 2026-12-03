import { describe, expect, it } from "vitest";
import { H01_SPEC, R02_SPEC } from "@/lib/hr-glyphs";
import {
  PRESERVED_CONSTANTS,
  R01_NORMALIZED_OUTER,
  SPINE_STATES,
  buildInterpolatedROuterPath,
  computeRInnerStemX,
  mapReleaseTimingToRProgress,
} from "@/lib/spine-separation";

describe("PRT-01E.2 spine separation & R01-to-R02 invariants", () => {
  it("preserves H01, Brass crossbar, and R02 target geometry", () => {
    expect(PRESERVED_CONSTANTS.h01Path).toBe(H01_SPEC.ivoryPath);
    expect(PRESERVED_CONSTANTS.brassCrossbar).toEqual({
      x: 22,
      y: 46,
      width: 39,
      height: 22,
    });
    expect(buildInterpolatedROuterPath(0)).toBe(R01_NORMALIZED_OUTER);
    expect(buildInterpolatedROuterPath(1)).toBe(R02_SPEC.outerPath);
  });

  it("interpolates R inner-stem monotonically from 31 to 22", () => {
    const samples = [0, 0.25, 0.5, 0.75, 1].map((p) => computeRInnerStemX(p));
    expect(samples).toEqual([31, 28.75, 26.5, 24.25, 22]);
    for (let i = 1; i < samples.length; i++) {
      expect(samples[i]).toBeLessThan(samples[i - 1]);
    }
  });

  it("maps release timing modes A, B, and C accurately", () => {
    expect(mapReleaseTimingToRProgress(0.15, "B-delayed")).toBe(0);
    expect(mapReleaseTimingToRProgress(0.85, "B-delayed")).toBe(1);
    expect(mapReleaseTimingToRProgress(0.65, "C-early")).toBe(1);
    expect(mapReleaseTimingToRProgress(0.5, "A-simultaneous")).toBe(0.5);
    expect(SPINE_STATES.S2.rX - (SPINE_STATES.S2.hX + 83)).toBe(36);
  });
});
