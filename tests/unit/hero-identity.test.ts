import { describe, expect, it } from "vitest";
import {
  computeWordmarkExpansionFrame,
  EMERGING_INSTANCE_IDS,
  HERO_M02_REST,
  HERO_TIMING_DESKTOP,
  HERO_TIMING_MOBILE,
  HERO_WORDMARK_FOLDED,
  HERO_WORDMARK_HORIZONTAL,
} from "@/lib/hero-identity";
import { R02_SPEC } from "@/lib/hr-glyphs";

describe("PRT-A hero identity model", () => {
  it("builds WM04-I01 horizontal model with exact 10 instances and S0->S3 anchor coords", () => {
    expect(HERO_WORDMARK_HORIZONTAL.id).toBe("WM04-I01");
    expect(HERO_WORDMARK_HORIZONTAL.viewBox).toBe("0 0 997 116");
    expect(HERO_WORDMARK_HORIZONTAL.instances).toHaveLength(10);
    expect(HERO_WORDMARK_HORIZONTAL.opticalOffsetPercent).toBe(-0.4);

    const { anchors } = HERO_WORDMARK_HORIZONTAL;
    expect(anchors.hEndX).toBe(0);
    expect(anchors.hEndY).toBe(0);
    expect(anchors.rStartX - anchors.hStartX).toBe(61);
    expect(anchors.rEndX).toBeGreaterThan(500);
  });

  it("builds FM01 folded model with 26-unit line gap and 0% optical offset", () => {
    expect(HERO_WORDMARK_FOLDED.id).toBe("FM01-GAP26");
    expect(HERO_WORDMARK_FOLDED.viewBox).toBe("0 0 540 258");
    expect(HERO_WORDMARK_FOLDED.instances).toHaveLength(10);
    expect(HERO_WORDMARK_FOLDED.opticalOffsetPercent).toBe(0);

    const { anchors } = HERO_WORDMARK_FOLDED;
    expect(anchors.hEndX).toBe(0);
    expect(anchors.hEndY).toBe(0);
    expect(anchors.rEndX).toBe(0);
    expect(anchors.rEndY).toBe(142);
  });

  it("computes continuous pantograph expansion frames from e=0 (M02) to e=1 (WM04-I01)", () => {
    const start = computeWordmarkExpansionFrame(HERO_WORDMARK_HORIZONTAL, 0);
    expect(start.hPos).toEqual({
      x: HERO_WORDMARK_HORIZONTAL.anchors.hStartX,
      y: HERO_WORDMARK_HORIZONTAL.anchors.hStartY,
    });
    expect(start.emergingOpacity).toBe(0);
    expect(start.rMorphProgress).toBe(0);

    const mid = computeWordmarkExpansionFrame(HERO_WORDMARK_HORIZONTAL, 0.5);
    expect(mid.hPos.x).toBeGreaterThan(0);
    expect(mid.hPos.x).toBeLessThan(HERO_WORDMARK_HORIZONTAL.anchors.hStartX);
    expect(mid.emergingOpacity).toBeGreaterThan(0.1);
    expect(mid.hardikAperture.width).toBeGreaterThan(0);

    // Verify zero adjacent glyph overlap once letters emerge (e >= 0.35)
    for (const sample of [0.4, 0.55, 0.75, 1]) {
      const f = computeWordmarkExpansionFrame(HERO_WORDMARK_HORIZONTAL, sample);
      const hardik = HERO_WORDMARK_HORIZONTAL.instances.filter(
        (i) => i.word === "HARDIK"
      );
      for (let i = 0; i < hardik.length - 1; i++) {
        const curRight =
          f.positions[hardik[i].instanceId].x + hardik[i].glyph.width;
        const nextLeft = f.positions[hardik[i + 1].instanceId].x;
        expect(curRight).toBeLessThanOrEqual(nextLeft);
      }
    }

    const end = computeWordmarkExpansionFrame(HERO_WORDMARK_HORIZONTAL, 1);
    expect(end.rMorphProgress).toBe(1);
    expect(end.emergingOpacity).toBe(1);
    for (const inst of HERO_WORDMARK_HORIZONTAL.instances) {
      expect(end.positions[inst.instanceId]).toEqual({ x: inst.x, y: inst.y });
    }
  });

  it("covers all 8 non-anchor glyphs in EMERGING_INSTANCE_IDS", () => {
    expect(EMERGING_INSTANCE_IDS).toHaveLength(8);
    expect(EMERGING_INSTANCE_IDS).not.toContain("H-01");
    expect(EMERGING_INSTANCE_IDS).not.toContain("R-02");
    expect(new Set(EMERGING_INSTANCE_IDS).size).toBe(8);
  });

  it("resolves R01->R02 compound path identically to R02_SPEC at progress=1", () => {
    expect(HERO_M02_REST.buildRPath(1)).toBe(R02_SPEC.compoundPath);
  });

  it("defines approved desktop (1.65s) and mobile (1.2s) timing contracts", () => {
    expect(HERO_TIMING_DESKTOP.totalSec).toBe(1.65);
    expect(HERO_TIMING_MOBILE.totalSec).toBe(1.2);
  });
});
