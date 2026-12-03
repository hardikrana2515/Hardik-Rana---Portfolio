import { describe, expect, it } from "vitest";
import { AKN_CANDIDATES } from "@/lib/akn-glyphs";
import { H01_SPEC, R02_SPEC } from "@/lib/hr-glyphs";

describe("PRT-01B.2 A, K, and N glyph geometry", () => {
  it("preserves approved H01 and R02 unchanged", () => {
    expect(H01_SPEC.ivoryPath).toBe(
      "M0 0 H22 V46 H61 V0 H83 V116 H61 V68 H22 V116 H0 Z"
    );
    expect(H01_SPEC.crossbar).toEqual({ x: 22, y: 46, width: 39, height: 22 });
    expect(R02_SPEC.outerPath).toBe(
      "M0 0 H49 Q94 0 94 38 Q94 63 67 73 L98 116 H71 L31 64 H22 V116 H0 Z"
    );
  });

  it("ensures every A/K/N candidate has positive bounds, capHeight 116, and closed subpaths", () => {
    for (const g of AKN_CANDIDATES) {
      expect(g.width).toBeGreaterThan(0);
      expect(g.height).toBe(116);
      expect(g.advanceWidth).toBe(g.width);
      const closedSubpaths = (g.path.match(/Z/g) ?? []).length;
      expect(closedSubpaths).toBe(g.subpathCount);
      expect(g.path.trim().startsWith("M")).toBe(true);
      expect(g.path.trim().endsWith("Z")).toBe(true);
    }
  });

  it("validates A01 and A02 transparent compound counters", () => {
    const aGlyphs = AKN_CANDIDATES.filter((g) => g.letter === "A");
    expect(aGlyphs).toHaveLength(2);
    for (const a of aGlyphs) {
      expect(a.hasCounter).toBe(true);
      expect(a.subpathCount).toBe(2);
      expect(a.counterBounds?.width).toBeGreaterThan(0);
      expect(a.counterBounds?.height).toBeGreaterThan(0);
    }
  });
});
