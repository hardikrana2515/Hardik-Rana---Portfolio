import { describe, expect, it } from "vitest";
import { APPROVED_GLYPH_REGISTRY, WORDMARK_SPECIMENS } from "@/lib/wordmark";

describe("PRT-01C HARDIK RANA wordmark assembly", () => {
  it("spells HARDIK RANA in exact order with 10 unique instance IDs", () => {
    for (const spec of WORDMARK_SPECIMENS) {
      expect(spec.instances).toHaveLength(10);
      expect(spec.instances.map((i) => i.glyph.letter).join("")).toBe(
        "HARDIKRANA"
      );
      const ids = new Set(spec.instances.map((i) => i.instanceId));
      expect(ids.size).toBe(10);
    }
  });

  it("reuses approved A02 and R02 definitions and assigns H-01 / R-02 anchors", () => {
    for (const spec of WORDMARK_SPECIMENS) {
      const aInstances = spec.instances.filter((i) => i.glyphId === "A02");
      const rInstances = spec.instances.filter((i) => i.glyphId === "R02");
      expect(aInstances).toHaveLength(3);
      expect(rInstances).toHaveLength(2);
      for (const a of aInstances) {
        expect(a.glyph.ivoryPath).toBe(APPROVED_GLYPH_REGISTRY.A02.ivoryPath);
      }
      for (const r of rInstances) {
        expect(r.glyph.ivoryPath).toBe(APPROVED_GLYPH_REGISTRY.R02.ivoryPath);
      }
      const anchors = spec.instances.filter((i) => i.isOriginalAnchor);
      expect(anchors.map((a) => a.instanceId)).toEqual(["H-01", "R-02"]);
      expect(anchors[0].glyph.brassCrossbar).toEqual({
        x: 22,
        y: 46,
        width: 39,
        height: 22,
      });
    }
  });

  it("computes accurate non-overlapping widths and preserves 116 capHeight", () => {
    const [wm01i01, wm01i02, wm02i01, wm02i02, wm03i01, wm03i02] =
      WORDMARK_SPECIMENS;
    expect(wm01i01.totalWidth).toBe(1023);
    expect(wm01i02.totalWidth).toBe(1055);
    expect(wm02i01.totalWidth).toBe(963);
    expect(wm02i02.totalWidth).toBe(995);
    expect(wm03i01.totalWidth).toBe(1111);
    expect(wm03i02.totalWidth).toBe(1143);

    for (const spec of WORDMARK_SPECIMENS) {
      expect(spec.capHeight).toBe(116);
      for (let i = 1; i < spec.instances.length; i++) {
        const prev = spec.instances[i - 1];
        const curr = spec.instances[i];
        expect(curr.x).toBeGreaterThan(prev.x + prev.glyph.width);
      }
    }
  });
});
