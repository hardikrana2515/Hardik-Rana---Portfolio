"use client";

import { useEffect, useState } from "react";
import { MATERIAL_PRESETS } from "@/motion/environment/material-presets";
import type {
  EnvironmentTelemetry,
  EnvironmentTreatmentId,
  EnvironmentTuningParams,
  RenderQualityId,
} from "@/motion/environment/types";
import styles from "./ReactiveEnvironment.module.css";

interface EnvironmentControlsProps {
  treatment: EnvironmentTreatmentId;
  tuning: EnvironmentTuningParams;
  telemetryRef: React.MutableRefObject<EnvironmentTelemetry | null>;
  onTreatmentChange: (next: EnvironmentTreatmentId) => void;
  onTuningChange: (next: EnvironmentTuningParams) => void;
}

const TREATMENT_OPTIONS: Array<{
  id: EnvironmentTreatmentId;
  label: string;
}> = [
  { id: "bg-a", label: "Magnetic Carbon" },
  { id: "bg-b", label: "Architectural Contours" },
  { id: "bg-c", label: "Engraved Engineering" },
  { id: "off", label: "Off" },
];

/**
 * Compact, collapsed-by-default prototype comparison dock for BG-A / BG-B / BG-C / Off.
 * Excluded from final production design.
 */
export function EnvironmentControls({
  treatment,
  tuning,
  telemetryRef,
  onTreatmentChange,
  onTuningChange,
}: EnvironmentControlsProps) {
  const [expanded, setExpanded] = useState(false);
  const [telemetrySnapshot, setTelemetrySnapshot] =
    useState<EnvironmentTelemetry | null>(null);

  useEffect(() => {
    if (!expanded) return;
    const id = window.setInterval(() => {
      if (telemetryRef.current) {
        setTelemetrySnapshot({ ...telemetryRef.current });
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [expanded, telemetryRef]);

  const activePreset = treatment !== "off" ? MATERIAL_PRESETS[treatment] : null;

  return (
    <aside
      className={styles.controlsDock}
      aria-label="Interactive environment comparison"
      data-env-controls="true"
    >
      {expanded ? (
        <div className={styles.drawer}>
          {activePreset ? (
            <p className={styles.drawerDesc}>{activePreset.description}</p>
          ) : (
            <p className={styles.drawerDesc}>
              Environment disabled — pure Carbon CSS canvas active.
            </p>
          )}

          <label className={styles.sliderRow}>
            <span>Intensity</span>
            <input
              type="range"
              min={0.2}
              max={1.6}
              step={0.05}
              value={tuning.intensity}
              onChange={(e) =>
                onTuningChange({ ...tuning, intensity: Number(e.target.value) })
              }
            />
            <span>{tuning.intensity.toFixed(2)}</span>
          </label>

          <label className={styles.sliderRow}>
            <span>Radius</span>
            <input
              type="range"
              min={0.08}
              max={0.35}
              step={0.01}
              value={tuning.radius}
              onChange={(e) =>
                onTuningChange({ ...tuning, radius: Number(e.target.value) })
              }
            />
            <span>{tuning.radius.toFixed(2)}</span>
          </label>

          <label className={styles.sliderRow}>
            <span>Recovery</span>
            <input
              type="range"
              min={0.3}
              max={1.6}
              step={0.05}
              value={tuning.recovery}
              onChange={(e) =>
                onTuningChange({ ...tuning, recovery: Number(e.target.value) })
              }
            />
            <span>{tuning.recovery.toFixed(2)}</span>
          </label>

          <label className={styles.sliderRow}>
            <span>Visibility</span>
            <input
              type="range"
              min={0.2}
              max={1.5}
              step={0.05}
              value={tuning.visibility}
              onChange={(e) =>
                onTuningChange({
                  ...tuning,
                  visibility: Number(e.target.value),
                })
              }
            />
            <span>{tuning.visibility.toFixed(2)}</span>
          </label>

          <label className={styles.sliderRow}>
            <span>Brass Highlight</span>
            <input
              type="range"
              min={0}
              max={1.5}
              step={0.05}
              value={tuning.brassHighlight}
              onChange={(e) =>
                onTuningChange({
                  ...tuning,
                  brassHighlight: Number(e.target.value),
                })
              }
            />
            <span>{tuning.brassHighlight.toFixed(2)}</span>
          </label>

          <label className={styles.qualityRow}>
            <span>Render Quality</span>
            <select
              value={tuning.quality}
              onChange={(e) =>
                onTuningChange({
                  ...tuning,
                  quality: e.target.value as RenderQualityId,
                })
              }
            >
              <option value="auto">Auto</option>
              <option value="high">High</option>
              <option value="balanced">Balanced</option>
              <option value="low">Low</option>
            </select>
          </label>

          <p className={styles.telemetryLine} data-env-telemetry="true">
            {telemetrySnapshot
              ? `${telemetrySnapshot.backend} · ${telemetrySnapshot.activeLoopState} · ch=${telemetrySnapshot.chapterValue} · e=${telemetrySnapshot.maxEnergy} · dpr=${telemetrySnapshot.dpr}`
              : "Initializing telemetry..."}
          </p>
        </div>
      ) : null}

      <div
        className={styles.dockBar}
        role="group"
        aria-label="Surface material"
      >
        {TREATMENT_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            className={
              treatment === opt.id ? styles.dockBtnActive : styles.dockBtn
            }
            aria-pressed={treatment === opt.id}
            onClick={() => onTreatmentChange(opt.id)}
          >
            {opt.label}
          </button>
        ))}

        <button
          type="button"
          className={styles.tuneToggle}
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Hide" : "Tune"}
        </button>
      </div>
    </aside>
  );
}
