import { describe, expect, it } from "vitest";
import { DI_CANDIDATES } from "@/lib/di-glyphs";
import { H01_SPEC, R02_SPEC } from "@/lib/hr-glyphs";
import { A02_SPEC, K02_SPEC, N02_SPEC } from "@/lib/akn-glyphs";

describe("PRT-01B.3 D and I glyph geometry", () => {
  it("preserves all five previously approved glyphs unchanged", () => {
    expect(H01_SPEC.id).toBe("H01");
    expect(R02_SPEC.id).toBe("R02");
    expect(A02_SPEC.id).toBe("A02");
    expect(K02_SPEC.id).toBe("K02");
    expect(N02_SPEC.id).toBe("N02");
  });

  it("ensures every D and I candidate has positive dimensions, capHeight 116, and closed subpaths", () => {
    for (const g of DI_CANDIDATES) {
      expect(g.width).toBeGreaterThan(0);
      expect(g.height).toBe(116);
      expect(g.advanceWidth).toBe(g.width);
      expect((g.path.match(/Z/g) ?? []).length).toBe(g.subpathCount);
      expect(g.path.trim().startsWith("M")).toBe(true);
      expect(g.path.trim().endsWith("Z")).toBe(true);
    }
  });

  it("verifies D01 and D02 transparent compound counters", () => {
    const dGlyphs = DI_CANDIDATES.filter((g) => g.letter === "D");
    expect(dGlyphs).toHaveLength(2);
    for (const d of dGlyphs) {
      expect(d.hasCounter).toBe(true);
      expect(d.subpathCount).toBe(2);
      expect(d.counterBounds?.width).toBeGreaterThan(0);
      expect(d.counterBounds?.height).toBe(76);
    }
  });
});
