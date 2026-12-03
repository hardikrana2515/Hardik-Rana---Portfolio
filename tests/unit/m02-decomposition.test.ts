import { describe, expect, it } from "vitest";
import {
  DEC02_REGIONS,
  DEC04_COUNTER_MODES,
  TRANSFORMATION_ANCHORS,
  buildM02ComparisonSvg,
} from "@/lib/m02-decomposition";

describe("PRT-01E.1 M02 decomposition topologies", () => {
  it("defines non-overlapping DEC-02 regions with single-paint shared spine", () => {
    expect(DEC02_REGIONS.hLeftStem).toEqual({
      x: 73,
      y: 37,
      width: 22,
      height: 116,
    });
    expect(DEC02_REGIONS.sharedSpine).toEqual({
      x: 134,
      y: 37,
      width: 22,
      height: 116,
    });
    expect(DEC02_REGIONS.rBodyNoSpine.startsWith("M156 37")).toBe(true);
  });

  it("preserves H-01 and R-02 persistent anchor metadata", () => {
    expect(TRANSFORMATION_ANCHORS.map((a) => a.instanceId)).toEqual([
      "H-01",
      "R-02",
    ]);
    expect(TRANSFORMATION_ANCHORS[0].ownsBrassCrossbar).toBe(true);
    expect(TRANSFORMATION_ANCHORS[1].initialGlyphId).toBe("R01");
    expect(TRANSFORMATION_ANCHORS[1].finalGlyphId).toBe("R02");
  });

  it("builds valid SVG comparison strings and DEC-04 compound path", () => {
    expect(buildM02ComparisonSvg("ORIGINAL")).toContain("M73 37");
    expect(buildM02ComparisonSvg("DEC-01")).toContain("translate(73, 37)");
    expect(buildM02ComparisonSvg("DEC-02")).toContain("M156 37");
    expect(DEC04_COUNTER_MODES.compoundEvenOdd.compoundPath).toContain(
      "M156 57 V94"
    );
  });
});
