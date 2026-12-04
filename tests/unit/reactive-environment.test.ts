import { describe, expect, it } from "vitest";
import { MATERIAL_PRESETS } from "@/motion/environment/material-presets";
import { resolveEnvironmentPolicy } from "@/motion/environment/performance-policy";
import {
  applyPointerImpulse,
  createDeformationGrid,
  stepDeformationGrid,
} from "@/motion/environment/simulation";

describe("PRT-B.1 reactive environment simulation & policy", () => {
  it("creates bounded RGBA8-ready deformation grid and clamps extreme impulses", () => {
    const grid = createDeformationGrid(48, 28);
    expect(grid.field.length).toBe(48 * 28 * 3);
    expect(grid.rgbaBuffer.length).toBe(48 * 28 * 4);

    // Extreme velocity impulse should remain bounded in [-1, 1]
    applyPointerImpulse(grid, {
      nx: 0.5,
      ny: 0.5,
      dx: 5,
      dy: -5,
      aspect: 1.6,
      radius: 0.2,
      intensity: 1.6,
    });

    for (let i = 0; i < grid.field.length; i++) {
      expect(grid.field[i]).toBeGreaterThanOrEqual(-1);
      expect(grid.field[i]).toBeLessThanOrEqual(1);
    }
  });

  it("recovers monotonically with time-step-independent damping and settles below idle threshold", () => {
    const gridA = createDeformationGrid(32, 20);
    const gridB = createDeformationGrid(32, 20);

    const impulse = {
      nx: 0.5,
      ny: 0.5,
      dx: 0.03,
      dy: -0.02,
      aspect: 1.6,
      radius: 0.2,
      intensity: 1.0,
    };
    applyPointerImpulse(gridA, impulse);
    applyPointerImpulse(gridB, impulse);

    let eA = 1;
    let eB = 1;
    // Compare 8x16ms vs 4x32ms (same 128ms elapsed)
    for (let i = 0; i < 8; i++) eA = stepDeformationGrid(gridA, 0.016, 0.9);
    for (let i = 0; i < 4; i++) eB = stepDeformationGrid(gridB, 0.032, 0.9);

    expect(Math.abs(eA - eB)).toBeLessThan(0.06);

    // Run until idle recovery
    for (let i = 0; i < 120; i++) {
      eA = stepDeformationGrid(gridA, 0.016, 0.9);
    }
    expect(eA).toBeLessThan(0.002);
  });

  it("resolves DPR caps and interaction rules for full, adaptive, and reduced modes", () => {
    const full = resolveEnvironmentPolicy({
      mode: "full",
      isFinePointer: true,
      quality: "auto",
    });
    expect(full.dprCap).toBe(1.75);
    expect(full.allowPointerDeformation).toBe(true);
    expect(full.staticOnly).toBe(false);

    const adaptive = resolveEnvironmentPolicy({
      mode: "adaptive",
      isFinePointer: false,
      quality: "auto",
    });
    expect(adaptive.dprCap).toBe(1.25);
    expect(adaptive.allowPointerDeformation).toBe(false);
    expect(adaptive.allowTouchScrollImpulse).toBe(true);

    const reduced = resolveEnvironmentPolicy({
      mode: "reduced",
      isFinePointer: true,
      quality: "auto",
    });
    expect(reduced.staticOnly).toBe(true);
    expect(reduced.allowPointerDeformation).toBe(false);
  });

  it("defines distinct shader modes for BG-A, BG-B, and BG-C", () => {
    expect(MATERIAL_PRESETS["bg-a"].shaderModeIndex).toBe(0);
    expect(MATERIAL_PRESETS["bg-b"].shaderModeIndex).toBe(1);
    expect(MATERIAL_PRESETS["bg-c"].shaderModeIndex).toBe(2);
  });
});
