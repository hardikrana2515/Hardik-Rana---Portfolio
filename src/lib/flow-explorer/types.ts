import type { ExhibitionId } from "@/lib/exhibitions";

export type FlowNodeFamily =
  | "laptop"
  | "smartphone"
  | "api"
  | "redis"
  | "mongodb"
  | "ai"
  | "crypto"
  | "media"
  | "peer"
  | "document"
  | "ledger";

export type FlowEdgeKind =
  "request" | "response" | "bidirectional" | "conditional" | "error";

export interface FlowStepSourceRef {
  repo: string;
  commit: string;
  file: string;
  fn: string;
  lines: string;
}

export interface FlowNodeDefinition {
  id: string;
  family: FlowNodeFamily;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  roleDescription: string;
}

export interface FlowEdgeDefinition {
  id: string;
  fromId: string;
  toId: string;
  kind: FlowEdgeKind;
  pathD: string;
  label?: string;
}

export interface TokenLedgerSnapshot {
  dailyLimit: number;
  dailyUsed: number;
  dailyReserved: number;
  dailyRemaining: number;
  monthlyLimit: number;
  monthlyUsed: number;
  status: string;
}

export interface ContextBudgetSnapshot {
  maxBudget: number;
  outputReserve: number;
  safetyMargin: number;
  summaryTokens: number;
  historyTokens: number;
  userTokens: number;
  summaryThreshold: number;
  summarized: boolean;
}

export interface FlowSnapshot {
  activeNodeIds: string[];
  processingNodeId: string;
  activeEdgeIds: string[];
  errorEdgeIds?: string[];
  packetLabel: string;
  packetKind:
    | "http-req"
    | "http-res"
    | "socket"
    | "crypto"
    | "quota"
    | "db"
    | "ai"
    | "media"
    | "webrtc"
    | "doc";
  syntheticPayload: Record<string, string | number | boolean>;
  statusBadge: string;
  ledger?: TokenLedgerSnapshot;
  contextBudget?: ContextBudgetSnapshot;
}

export interface FlowStepDefinition {
  id: string;
  title: string;
  plainSummary?: string;
  summary: string;
  originId: string;
  destinationId: string;
  edgeId: string;
  direction: "forward" | "reverse";
  branchCondition?: string;
  stateBefore: string;
  stateAfter: string;
  errorBehavior?: string;
  source: FlowStepSourceRef;
  snapshot: FlowSnapshot;
}

export interface FlowScenarioDefinition {
  id: string;
  code: string;
  projectId: ExhibitionId;
  tier: "primary" | "advanced";
  title: string;
  subtitle: string;
  caveatBadge?: string;
  nodes: FlowNodeDefinition[];
  edges: FlowEdgeDefinition[];
  steps: FlowStepDefinition[];
}

export function validateScenarioIntegrity(
  scenario: FlowScenarioDefinition
): string[] {
  const errors: string[] = [];
  const nodeIds = new Set(scenario.nodes.map((n) => n.id));
  const edgeMap = new Map(scenario.edges.map((e) => [e.id, e]));

  for (const edge of scenario.edges) {
    if (!nodeIds.has(edge.fromId)) {
      errors.push(
        `${scenario.code}: edge ${edge.id} missing fromId ${edge.fromId}`
      );
    }
    if (!nodeIds.has(edge.toId)) {
      errors.push(
        `${scenario.code}: edge ${edge.id} missing toId ${edge.toId}`
      );
    }
    if (!edge.pathD.trim().startsWith("M")) {
      errors.push(`${scenario.code}: edge ${edge.id} pathD must start with M`);
    }
  }

  if (scenario.steps.length === 0) {
    errors.push(`${scenario.code}: scenario has no steps`);
  }

  for (const step of scenario.steps) {
    if (!nodeIds.has(step.originId)) {
      errors.push(
        `${scenario.code} ${step.id}: unknown originId ${step.originId}`
      );
    }
    if (!nodeIds.has(step.destinationId)) {
      errors.push(
        `${scenario.code} ${step.id}: unknown destinationId ${step.destinationId}`
      );
    }
    if (!edgeMap.has(step.edgeId)) {
      errors.push(`${scenario.code} ${step.id}: unknown edgeId ${step.edgeId}`);
    }
    if (!nodeIds.has(step.snapshot.processingNodeId)) {
      errors.push(
        `${scenario.code} ${step.id}: unknown processingNodeId ${step.snapshot.processingNodeId}`
      );
    }
    if (step.snapshot.ledger) {
      const l = step.snapshot.ledger;
      if (l.dailyUsed + l.dailyReserved + l.dailyRemaining !== l.dailyLimit) {
        errors.push(
          `${scenario.code} ${step.id}: daily invariant broken (${l.dailyUsed} + ${l.dailyReserved} + ${l.dailyRemaining} !== ${l.dailyLimit})`
        );
      }
    }
  }

  return errors;
}
