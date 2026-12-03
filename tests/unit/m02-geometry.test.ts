import { describe, expect, it } from "vitest";
import { M02_METRICS, M02_SOURCE } from "@/lib/m02-geometry";

describe("M02 immutable geometry constants", () => {
  it("preserves exact original viewBox and fills", () => {
    expect(M02_SOURCE.viewBox).toBe("0 0 300 190");
    expect(M02_SOURCE.fills).toEqual({
      ivory: "#E6E0D4",
      canvas: "#131414",
      brass: "#C7A66B",
    });
  });

  it("derives exact stem, crossbar, and R counter measurements", () => {
    expect(M02_METRICS.bounds).toEqual({
      minX: 73,
      maxX: 232,
      minY: 37,
      maxY: 153,
      width: 159,
      height: 116,
    });
    expect(M02_METRICS.leftStemWidth).toBe(22);
    expect(M02_METRICS.sharedStemUpperWidth).toBe(22);
    expect(M02_METRICS.sharedStemLowerWidth).toBe(31);
    expect(M02_METRICS.crossbarWidth).toBe(39);
    expect(M02_METRICS.crossbarHeight).toBe(22);
    expect(M02_METRICS.rTopBarThickness).toBe(20);
    expect(M02_METRICS.rBowlRightThickness).toBe(23);
  });
});
