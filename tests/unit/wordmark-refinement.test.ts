import { describe, expect, it } from "vitest";
import {
  FM01_DEFAULT,
  FM02_DEFAULT,
  RUX_VIEWPORT_MATRIX,
  WM04_I01,
  WM04_REFINED_GAPS,
  calculateRenderedCapHeight,
  getAvailableContentWidth,
} from "@/lib/wordmark";

describe("PRT-01D optical spacing and responsive composition", () => {
  it("computes pair-specific WM04 bounds without collisions", () => {
    expect(WM04_I01.totalInkWidth).toBe(871);
    const gapSum = Object.values(WM04_REFINED_GAPS).reduce((a, b) => a + b, 0);
    expect(gapSum).toBe(126);
    expect(WM04_I01.totalWidth).toBe(997);
    expect(WM04_I01.instances).toHaveLength(10);

    for (let i = 1; i < WM04_I01.instances.length; i++) {
      const prev = WM04_I01.instances[i - 1];
      const curr = WM04_I01.instances[i];
      expect(curr.x).toBeGreaterThan(prev.x + prev.glyph.width);
    }
  });

  it("constructs FM01 and FM02 folded layouts preserving anchors and bounds", () => {
    expect(FM01_DEFAULT.totalWidth).toBe(540);
    expect(FM02_DEFAULT.totalWidth).toBe(540);
    expect(FM01_DEFAULT.totalHeight).toBe(116 * 2 + 26);

    const fm01R2 = FM01_DEFAULT.instances.find((i) => i.instanceId === "R-02");
    const fm02R2 = FM02_DEFAULT.instances.find((i) => i.instanceId === "R-02");
    expect(fm01R2?.x).toBe(0);
    expect(fm02R2?.x).toBe(Math.round((540 - 414) / 2));
    expect(fm01R2?.y).toBe(142);
  });

  it("covers all 15 RUX-1.0 viewports and calculates rendered cap heights", () => {
    expect(RUX_VIEWPORT_MATRIX).toHaveLength(15);
    expect(calculateRenderedCapHeight(960, 963)).toBeCloseTo(115.638, 2);
    const vp1440 = RUX_VIEWPORT_MATRIX.find((v) => v.width === 1440)!;
    expect(getAvailableContentWidth(vp1440)).toBe(1312);
  });
});
