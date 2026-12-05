import { describe, expect, it } from "vitest";
import {
  PROJECT_FLOW_SCENARIOS,
  validateScenarioIntegrity,
} from "@/lib/flow-explorer";

describe("PRT-B.4 Chromatic Isometric Engineering Journeys", () => {
  it("defines exactly one flagship journey per project (Nuvora, Talkyy, Wordloom) with 8 stages each", () => {
    expect(PROJECT_FLOW_SCENARIOS.nuvora.length).toBe(1);
    expect(PROJECT_FLOW_SCENARIOS.talkyy.length).toBe(1);
    expect(PROJECT_FLOW_SCENARIOS.wordloom.length).toBe(1);

    expect(PROJECT_FLOW_SCENARIOS.nuvora[0].title).toBe(
      "From Prompt to Intelligence"
    );
    expect(PROJECT_FLOW_SCENARIOS.talkyy[0].title).toBe(
      "From Message to Connection"
    );
    expect(PROJECT_FLOW_SCENARIOS.wordloom[0].title).toBe(
      "From Thought to Publication"
    );

    expect(PROJECT_FLOW_SCENARIOS.nuvora[0].steps.length).toBe(8);
    expect(PROJECT_FLOW_SCENARIOS.talkyy[0].steps.length).toBe(8);
    expect(PROJECT_FLOW_SCENARIOS.wordloom[0].steps.length).toBe(8);
  });

  it("passes structural, path, and plain-English integrity checks for every journey", () => {
    for (const scenarios of Object.values(PROJECT_FLOW_SCENARIOS)) {
      for (const sc of scenarios) {
        expect(validateScenarioIntegrity(sc)).toEqual([]);
      }
    }
  });

  it("attaches verified commit SHA, file path, function, and line range to every stage", () => {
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
