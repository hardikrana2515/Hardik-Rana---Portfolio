"use client";

import { useState } from "react";
import { gsap, ScrollTrigger } from "@/motion/gsap-client";
import { MotionSmokeProbe } from "@/components/foundation/MotionSmokeProbe";

export function ProbeLifecycleHarness() {
  const [mounted, setMounted] = useState(true);
  const [cycles, setCycles] = useState(0);
  const [unmountCounts, setUnmountCounts] = useState<{
    tweens: number;
    triggers: number;
  } | null>(null);

  const handleToggle = () => {
    if (mounted) {
      setMounted(false);
      queueMicrotask(() => {
        setUnmountCounts({
          tweens: gsap.globalTimeline.getChildren(true, true, false).length,
          triggers: ScrollTrigger.getAll().length,
        });
      });
    } else {
      setMounted(true);
      setCycles((c) => c + 1);
    }
  };

  return (
    <div data-testid="probe-harness" data-probe-mounted={String(mounted)}>
      <div
        style={{
          marginBottom: "1rem",
          display: "flex",
          gap: "1rem",
          alignItems: "center",
        }}
      >
        <button
          type="button"
          onClick={handleToggle}
          data-testid="toggle-probe-btn"
          style={{
            backgroundColor: "var(--color-raised)",
            color: "var(--color-text)",
            border: "1px solid var(--color-border)",
            padding: "0.5rem 0.875rem",
            fontFamily: "var(--font-mono)",
            fontSize: "0.875rem",
            cursor: "pointer",
          }}
        >
          {mounted ? "Unmount Probe" : "Mount Probe"}
        </button>
        <span
          data-testid="probe-cycle-count"
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.875rem",
            color: "var(--color-text-muted)",
          }}
        >
          Cycles: {cycles}
        </span>
        {unmountCounts && !mounted ? (
          <span
            data-testid="unmount-cleanup-stats"
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.875rem",
              color: "var(--color-success)",
            }}
          >
            Active tweens: {unmountCounts.tweens} | ScrollTriggers:{" "}
            {unmountCounts.triggers}
          </span>
        ) : null}
      </div>
      {mounted ? <MotionSmokeProbe /> : null}
    </div>
  );
}
