import type { ExhibitionId } from "@/lib/exhibitions";
import { NUVORA_SCENARIOS } from "./scenarios-nuvora";
import { TALKYY_SCENARIOS } from "./scenarios-talkyy";
import { WORDLOOM_SCENARIOS } from "./scenarios-wordloom";
import type { FlowScenarioDefinition } from "./types";

export * from "./types";

export const PROJECT_FLOW_SCENARIOS: Record<
  ExhibitionId,
  FlowScenarioDefinition[]
> = {
  nuvora: NUVORA_SCENARIOS,
  talkyy: TALKYY_SCENARIOS,
  wordloom: WORDLOOM_SCENARIOS,
};
