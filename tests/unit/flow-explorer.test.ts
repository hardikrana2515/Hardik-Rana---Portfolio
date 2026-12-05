import { describe, expect, it } from "vitest";
import {
  PROJECT_FLOW_SCENARIOS,
  validateScenarioIntegrity,
} from "@/lib/flow-explorer";

describe("PRT-B.4 Industrial Isometric Engineering Explorer scenarios", () => {
  it("defines 20 source-verified scenarios across Nuvora (7), Talkyy (7), and Wordloom (6)", () => {
    expect(PROJECT_FLOW_SCENARIOS.nuvora.length).toBe(7);
    expect(PROJECT_FLOW_SCENARIOS.talkyy.length).toBe(7);
    expect(PROJECT_FLOW_SCENARIOS.wordloom.length).toBe(6);

    const primaryCount = Object.values(PROJECT_FLOW_SCENARIOS)
      .flat()
      .filter((s) => s.tier === "primary").length;
    const advancedCount = Object.values(PROJECT_FLOW_SCENARIOS)
      .flat()
      .filter((s) => s.tier === "advanced").length;

    expect(primaryCount).toBe(10);
    expect(advancedCount).toBe(10);
  });

  it("passes structural, path, and N-02 token accounting invariants for every scenario", () => {
    for (const scenarios of Object.values(PROJECT_FLOW_SCENARIOS)) {
      for (const sc of scenarios) {
        expect(validateScenarioIntegrity(sc)).toEqual([]);
      }
    }
  });

  it("attaches verified commit SHA, file path, function, and line range to every step", () => {
    for (const scenarios of Object.values(PROJECT_FLOW_SCENARIOS)) {
      for (const sc of scenarios) {
        for (const step of sc.steps) {
          expect(step.source.commit.length).toBe(40);
          expect(step.source.file.length).toBeGreaterThan(3);
          expect(step.source.fn.length).toBeGreaterThan(1);
          expect(step.source.lines.length).toBeGreaterThan(0);
        }
      }
    }
  });
});
