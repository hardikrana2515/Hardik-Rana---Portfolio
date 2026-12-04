export type EnvironmentTreatmentId = "bg-a" | "bg-b" | "bg-c" | "off";

export type RenderQualityId = "auto" | "high" | "balanced" | "low";

export interface EnvironmentTuningParams {
  intensity: number; // 0.2 .. 1.6
  radius: number; // 0.08 .. 0.35 (normalized viewport radius)
  recovery: number; // 0.3 .. 1.6 (spring damping speed)
  visibility: number; // 0.2 .. 1.5 (overall surface relief visibility)
  brassHighlight: number; // 0.0 .. 1.5 (kinetic Brass highlight strength)
  quality: RenderQualityId;
}

export interface EnvironmentPerformancePolicy {
  dprCap: number;
  gridCols: number;
  gridRows: number;
  allowPointerDeformation: boolean;
  allowTouchScrollImpulse: boolean;
  staticOnly: boolean;
  idleEnergyThreshold: number;
}

export interface EnvironmentTelemetry {
  backend: "webgl2" | "css-fallback" | "disabled";
  activeLoopState: "active" | "idle-suspended" | "disabled";
  treatment: EnvironmentTreatmentId;
  chapterValue: number;
  maxEnergy: number;
  dpr: number;
  avgFrameMs: number;
  contextLostCount: number;
}
