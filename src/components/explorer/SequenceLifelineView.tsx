"use client";

import type { FlowScenarioDefinition } from "@/lib/flow-explorer";
import styles from "./EngineeringExplorer.module.css";

interface SequenceLifelineViewProps {
  scenario: FlowScenarioDefinition;
  activeStepIndex: number;
  onSelectStep: (idx: number) => void;
}

/**
 * Synchronized time-ordered Sequence View inspired by Protocol Explorer.
 * Shares the exact same scenario state and stepIndex as IsometricTopologySvg.
 */
export function SequenceLifelineView({
  scenario,
  activeStepIndex,
  onSelectStep,
}: SequenceLifelineViewProps) {
  const nodeMap = new Map(scenario.nodes.map((n) => [n.id, n]));

  return (
    <div
      className={styles.sequenceWrap}
      data-flow-sequence="true"
      aria-label={`${scenario.title} sequence timeline`}
    >
      <ol className={styles.sequenceList}>
        {scenario.steps.map((st, idx) => {
          const isActive = idx === activeStepIndex;
          const isPast = idx < activeStepIndex;
          const origin = nodeMap.get(st.originId);
          const dest = nodeMap.get(st.destinationId);

          return (
            <li key={st.id}>
              <button
                type="button"
                className={
                  isActive
                    ? styles.sequenceRowActive
                    : isPast
                      ? styles.sequenceRowPast
                      : styles.sequenceRow
                }
                aria-current={isActive ? "step" : undefined}
                onClick={() => onSelectStep(idx)}
              >
                <span className={styles.seqStepNum}>0{idx + 1}</span>
                <span className={styles.seqRoute}>
                  <span>{origin?.label ?? st.originId}</span>
                  <span className={styles.seqArrow} aria-hidden="true">
                    {st.direction === "forward" ? " ──▶ " : " ◀── "}
                  </span>
                  <span>{dest?.label ?? st.destinationId}</span>
                </span>
                <span className={styles.seqPacket}>
                  {st.snapshot.packetLabel}
                </span>
                <span className={styles.seqTitle}>{st.title}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
