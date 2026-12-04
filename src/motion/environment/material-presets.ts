import type { EnvironmentTreatmentId, EnvironmentTuningParams } from "./types";

export interface MaterialPreset {
  id: Exclude<EnvironmentTreatmentId, "off">;
  label: string;
  shortLabel: string;
  description: string;
  shaderModeIndex: number;
  defaults: Omit<EnvironmentTuningParams, "quality">;
}

export const MATERIAL_PRESETS: Record<
  Exclude<EnvironmentTreatmentId, "off">,
  MaterialPreset
> = {
  "bg-a": {
    id: "bg-a",
    label: "BG-A · Magnetic Carbon",
    shortLabel: "Magnetic Carbon",
    description:
      "Symbol-free matte machined Carbon heightfield with finite-difference normals and localized kinetic Brass highlights.",
    shaderModeIndex: 0,
    defaults: {
      intensity: 1.0,
      radius: 0.2,
      recovery: 0.9,
      visibility: 1.0,
      brassHighlight: 1.0,
    },
  },
  "bg-b": {
    id: "bg-b",
    label: "BG-B · Architectural Contours",
    shortLabel: "Architectural Contours",
    description:
      "Anti-aliased topographic datum pathways that bend physically around pointer velocity and morph per chapter.",
    shaderModeIndex: 1,
    defaults: {
      intensity: 1.0,
      radius: 0.22,
      recovery: 0.85,
      visibility: 1.0,
      brassHighlight: 0.95,
    },
  },
  "bg-c": {
    id: "bg-c",
    label: "BG-C · Engraved Engineering",
    shortLabel: "Engraved Engineering",
    description:
      "Machined Carbon surface with recessed monochrome stack relief deformed by the live field (excluded behind P06).",
    shaderModeIndex: 2,
    defaults: {
      intensity: 1.0,
      radius: 0.2,
      recovery: 0.9,
      visibility: 1.0,
      brassHighlight: 1.0,
    },
  },
};
