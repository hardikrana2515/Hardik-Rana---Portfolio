export type RenderQualityId = "auto" | "high" | "balanced" | "low";

export interface EnvironmentPerformancePolicy {
  dprCap: number;
  gridCols: number;
  gridRows: number;
  allowPointerDeformation: boolean;
  allowTouchScrollImpulse: boolean;
  staticOnly: boolean;
  idleEnergyThreshold: number;
}

export interface MagneticCarbonConfig {
  intensity: number;
  radius: number;
  recovery: number;
}

export const MAGNETIC_CARBON_DEFAULTS: MagneticCarbonConfig = {
  intensity: 1.05,
  radius: 0.21,
  recovery: 0.88,
};
