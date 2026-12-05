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
  | "document";

export type FlowEdgeKind =
  "request" | "response" | "bidirectional" | "conditional" | "error";

export type PacketObjectKind =
  | "request"
  | "token"
  | "context"
  | "record"
  | "ai-response"
  | "response"
  | "message"
  | "encrypted"
  | "signal"
  | "ack"
  | "document"
  | "image"
  | "publication";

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
  contextualNotes?: string;
}

export interface FlowEdgeDefinition {
  id: string;
  fromId: string;
  toId: string;
  kind: FlowEdgeKind;
  pathD: string;
  label?: string;
}

export interface FlowSnapshot {
  activeNodeIds: string[];
  processingNodeId: string;
  activeEdgeIds: string[];
  errorEdgeIds?: string[];
  packetLabel: string;
  packetObjectKind: PacketObjectKind;
  syntheticPayload: Record<string, string | number | boolean>;
  statusBadge: string;
}

export interface FlowStepDefinition {
  id: string;
  title: string;
  plainSummary: string;
  technicalDetail: string;
  originId: string;
  destinationId: string;
  edgeId: string;
  direction: "forward" | "reverse";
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
  tier: "primary";
  title: string;
  subtitle: string;
  nodes: FlowNodeDefinition[];
  edges: FlowEdgeDefinition[];
  steps: FlowStepDefinition[];
}

export function validateScenarioIntegrity(
  scenario: FlowScenarioDefinition
): string[] {
  const errors: string[] = [];
  const nodeIds = new Set(scenario.nodes.map((n) => n.id));
  const edgeIds = new Set(scenario.edges.map((e) => e.id));

  if (scenario.nodes.length < 3) {
    errors.push(`${scenario.id}: expected at least 3 nodes`);
  }
  if (scenario.steps.length < 6) {
    errors.push(`${scenario.id}: expected at least 6 flagship stages`);
  }

  for (const edge of scenario.edges) {
    if (!nodeIds.has(edge.fromId)) {
      errors.push(
        `${scenario.id}: edge ${edge.id} unknown fromId ${edge.fromId}`
      );
    }
    if (!nodeIds.has(edge.toId)) {
      errors.push(`${scenario.id}: edge ${edge.id} unknown toId ${edge.toId}`);
    }
    if (!edge.pathD.startsWith("M ")) {
      errors.push(`${scenario.id}: edge ${edge.id} invalid SVG pathD`);
    }
  }

  for (const step of scenario.steps) {
    if (!nodeIds.has(step.originId)) {
      errors.push(
        `${scenario.id}:${step.id} unknown originId ${step.originId}`
      );
    }
    if (!nodeIds.has(step.destinationId)) {
      errors.push(
        `${scenario.id}:${step.id} unknown destinationId ${step.destinationId}`
      );
    }
    if (!edgeIds.has(step.edgeId)) {
      errors.push(`${scenario.id}:${step.id} unknown edgeId ${step.edgeId}`);
    }
    if (!nodeIds.has(step.snapshot.processingNodeId)) {
      errors.push(
        `${scenario.id}:${step.id} unknown processingNodeId ${step.snapshot.processingNodeId}`
      );
    }
    if (!step.plainSummary.trim()) {
      errors.push(`${scenario.id}:${step.id} missing plainSummary`);
    }
    if (!step.source.commit || step.source.commit.length !== 40) {
      errors.push(`${scenario.id}:${step.id} invalid commit SHA`);
    }
  }

  return errors;
}
