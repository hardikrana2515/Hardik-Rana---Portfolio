"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/motion/gsap-client";
import { M02_SOURCE } from "@/lib/m02-geometry";
import { H01_SPEC, R01_SPEC } from "@/lib/hr-glyphs";
import {
  DIAGNOSTIC_DURATIONS_MS,
  SPINE_STATES,
  buildInterpolatedRCompoundPath,
  buildInterpolatedROuterPath,
  computeRInnerStemX,
  getGsapEaseName,
  mapReleaseTimingToRProgress,
  type CounterRenderMode,
  type LabEasingId,
  type MotionExperimentId,
  type ReleaseTimingId,
} from "@/lib/spine-separation";
import styles from "@/app/prototype/identity/spine-separation/page.module.css";

gsap.registerPlugin(useGSAP);

export function SpineSeparationLab() {
  const scopeRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const s0GroupRef = useRef<SVGGElement | null>(null);
  const s1GroupRef = useRef<SVGGElement | null>(null);
  const hGroupRef = useRef<SVGGElement | null>(null);
  const rGroupRef = useRef<SVGGElement | null>(null);
  const rPathRef = useRef<SVGPathElement | null>(null);
  const rCounterRef = useRef<SVGPathElement | null>(null);

  const [technique, setTechnique] = useState<MotionExperimentId>("MOTEXP-03");
  const [timingMode, setTimingMode] = useState<ReleaseTimingId>("B-delayed");
  const [durationMs, setDurationMs] = useState<number>(650);
  const [easing, setEasing] = useState<LabEasingId>("precision");
  const [counterMode, setCounterMode] = useState<CounterRenderMode>("painted");
  const [handoffMode, setHandoffMode] = useState<"synchronized" | "direct">(
    "synchronized"
  );
  const [progress, setProgress] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [morphReady, setMorphReady] = useState<boolean>(false);
  const reducedMotion = useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );

  const [telemetry, setTelemetry] = useState<{
    hX: number;
    rX: number;
    rInnerX: number;
    activeState: "S0" | "S1" | "S2";
  }>({
    hX: SPINE_STATES.S0.hX,
    rX: SPINE_STATES.S0.rX,
    rInnerX: SPINE_STATES.S0.rInnerX,
    activeState: "S0",
  });

  // Load MorphSVGPlugin only inside this isolated laboratory when MOTEXP-02 is chosen
  useEffect(() => {
    let active = true;
    if (technique === "MOTEXP-02" && !morphReady) {
      import("gsap/MorphSVGPlugin")
        .then((mod) => {
          gsap.registerPlugin(mod.MorphSVGPlugin);
          if (active) setMorphReady(true);
        })
        .catch(() => {
          if (active) setMorphReady(false);
        });
    }
    return () => {
      active = false;
    };
  }, [technique, morphReady]);

  const applyFrameState = (
    p: number,
    opts: {
      tech: MotionExperimentId;
      timing: ReleaseTimingId;
      counter: CounterRenderMode;
      handoff: "synchronized" | "direct";
    }
  ) => {
    const useS0 = opts.handoff === "synchronized" && p === 0;
    if (s0GroupRef.current) {
      s0GroupRef.current.style.display = useS0 ? "inline" : "none";
    }
    if (s1GroupRef.current) {
      s1GroupRef.current.style.display = useS0 ? "none" : "inline";
    }

    const sepRatio = opts.tech === "MOTEXP-01" ? 0 : p;
    const hX = Number((73 - 29 * sepRatio).toFixed(3));
    const rX = Number((134 + 29 * sepRatio).toFixed(3));

    if (hGroupRef.current) {
      hGroupRef.current.setAttribute("transform", `translate(${hX}, 37)`);
    }
    if (rGroupRef.current) {
      rGroupRef.current.setAttribute("transform", `translate(${rX}, 37)`);
    }

    const rProg =
      opts.tech === "MOTEXP-01"
        ? p
        : mapReleaseTimingToRProgress(p, opts.timing);
    const rInnerX = computeRInnerStemX(rProg);

    if (opts.tech !== "MOTEXP-02" && rPathRef.current) {
      const d =
        opts.counter === "transparent"
          ? buildInterpolatedRCompoundPath(rProg)
          : buildInterpolatedROuterPath(rProg);
      rPathRef.current.setAttribute("d", d);
    }

    if (rCounterRef.current) {
      rCounterRef.current.style.display =
        opts.counter === "painted" ? "inline" : "none";
    }

    const activeState =
      p === 0 && opts.handoff === "synchronized"
        ? "S0"
        : p === 1 && opts.tech !== "MOTEXP-01"
          ? "S2"
          : "S1";
    setTelemetry({ hX, rX, rInnerX, activeState });
  };

  useGSAP(
    () => {
      if (tlRef.current) {
        tlRef.current.kill();
        tlRef.current = null;
      }

      if (technique === "MOTEXP-02" && !morphReady) {
        applyFrameState(0, {
          tech: technique,
          timing: timingMode,
          counter: counterMode,
          handoff: handoffMode,
        });
        return;
      }

      const dur = durationMs / 1000;
      const easeName = getGsapEaseName(easing);
      const proxy = { p: 0 };

      const tl = gsap.timeline({
        paused: true,
        onUpdate: () => {
          const val = tl.progress();
          setProgress(val);
          applyFrameState(val, {
            tech: technique,
            timing: timingMode,
            counter: counterMode,
            handoff: handoffMode,
          });
        },
        onComplete: () => setIsPlaying(false),
        onReverseComplete: () => setIsPlaying(false),
      });

      if (technique === "MOTEXP-02" && rPathRef.current) {
        const targetShape =
          counterMode === "transparent"
            ? buildInterpolatedRCompoundPath(1)
            : buildInterpolatedROuterPath(1);
        tl.to(proxy, { p: 1, duration: dur, ease: easeName }, 0);
        tl.to(
          rPathRef.current,
          {
            morphSVG: { shape: targetShape, type: "linear" },
            duration: dur,
            ease: easeName,
          },
          0
        );
      } else {
        tl.to(proxy, { p: 1, duration: dur, ease: easeName }, 0);
      }

      tl.progress(0);
      applyFrameState(0, {
        tech: technique,
        timing: timingMode,
        counter: counterMode,
        handoff: handoffMode,
      });
      setProgress(0);
      setIsPlaying(false);
      tlRef.current = tl;

      return () => {
        tl.kill();
        tlRef.current = null;
      };
    },
    {
      scope: scopeRef,
      dependencies: [
        technique,
        timingMode,
        durationMs,
        easing,
        counterMode,
        handoffMode,
        morphReady,
      ],
    }
  );

  const handlePlay = () => {
    if (!tlRef.current) return;
    if (tlRef.current.progress() >= 1) {
      tlRef.current.progress(0);
    }
    setIsPlaying(true);
    tlRef.current.play();
  };

  const handlePause = () => {
    if (!tlRef.current) return;
    tlRef.current.pause();
    setIsPlaying(false);
  };

  const handleReplay = () => {
    if (!tlRef.current) return;
    setIsPlaying(true);
    tlRef.current.restart();
  };

  const handleReverse = () => {
    if (!tlRef.current) return;
    setIsPlaying(true);
    tlRef.current.reverse();
  };

  const handleReset = () => {
    if (!tlRef.current) return;
    tlRef.current.pause(0);
    setIsPlaying(false);
    setProgress(0);
    applyFrameState(0, {
      tech: technique,
      timing: timingMode,
      counter: counterMode,
      handoff: handoffMode,
    });
  };

  const handleScrub = (nextVal: number) => {
    if (!tlRef.current) return;
    tlRef.current.pause();
    setIsPlaying(false);
    tlRef.current.progress(nextVal);
    setProgress(nextVal);
    applyFrameState(nextVal, {
      tech: technique,
      timing: timingMode,
      counter: counterMode,
      handoff: handoffMode,
    });
  };

  return (
    <div ref={scopeRef} data-testid="spine-separation-lab">
      {/* Controls */}
      <div className={styles.controlsCard} data-testid="lab-controls">
        <div className={styles.buttonRow}>
          <button type="button" onClick={handlePlay} data-testid="btn-play">
            Play
          </button>
          <button type="button" onClick={handlePause} data-testid="btn-pause">
            Pause
          </button>
          <button type="button" onClick={handleReplay} data-testid="btn-replay">
            Replay
          </button>
          <button
            type="button"
            onClick={handleReverse}
            data-testid="btn-reverse"
          >
            Reverse
          </button>
          <button type="button" onClick={handleReset} data-testid="btn-reset">
            Reset
          </button>
        </div>

        <div className={styles.sliderRow}>
          <label htmlFor="progress-scrubber">
            Progress:{" "}
            <strong data-testid="progress-label">
              {Math.round(progress * 100)}%
            </strong>
          </label>
          <input
            id="progress-scrubber"
            data-testid="progress-scrubber"
            type="range"
            min={0}
            max={100}
            step={1}
            value={Math.round(progress * 100)}
            onChange={(e) => handleScrub(Number(e.target.value) / 100)}
          />
        </div>

        <div className={styles.selectGrid}>
          <label>
            Technique
            <select
              data-testid="select-technique"
              value={technique}
              onChange={(e) =>
                setTechnique(e.target.value as MotionExperimentId)
              }
            >
              <option value="MOTEXP-01">MOTEXP-01 (Coordinate Only)</option>
              <option value="MOTEXP-02">MOTEXP-02 (MorphSVGPlugin)</option>
              <option value="MOTEXP-03">MOTEXP-03 (Hybrid GSAP)</option>
            </select>
          </label>

          <label>
            Release Timing
            <select
              data-testid="select-timing"
              value={timingMode}
              onChange={(e) => setTimingMode(e.target.value as ReleaseTimingId)}
            >
              <option value="A-simultaneous">A: Simultaneous (0–100%)</option>
              <option value="B-delayed">B: Delayed (20–85%)</option>
              <option value="C-early">C: Early (0–65%)</option>
            </select>
          </label>

          <label>
            Duration
            <select
              data-testid="select-duration"
              value={durationMs}
              onChange={(e) => setDurationMs(Number(e.target.value))}
            >
              {DIAGNOSTIC_DURATIONS_MS.map((ms) => (
                <option key={ms} value={ms}>
                  {ms}ms
                </option>
              ))}
            </select>
          </label>

          <label>
            Easing
            <select
              data-testid="select-easing"
              value={easing}
              onChange={(e) => setEasing(e.target.value as LabEasingId)}
            >
              <option value="linear">Linear</option>
              <option value="precision">Precision (1-(1-t)^3)</option>
              <option value="cinema">Cinema (cubic in-out)</option>
              <option value="mechanical">Mechanical (quartic in-out)</option>
            </select>
          </label>

          <label>
            Counter
            <select
              data-testid="select-counter"
              value={counterMode}
              onChange={(e) =>
                setCounterMode(e.target.value as CounterRenderMode)
              }
            >
              <option value="painted">Painted (#131414)</option>
              <option value="transparent">Transparent (evenodd)</option>
            </select>
          </label>

          <label>
            Handoff
            <select
              data-testid="select-handoff"
              value={handoffMode}
              onChange={(e) =>
                setHandoffMode(e.target.value as "synchronized" | "direct")
              }
            >
              <option value="synchronized">Synchronized (S0 at 0%)</option>
              <option value="direct">Direct (S1 at 0%)</option>
            </select>
          </label>
        </div>

        <p className={styles.telemetry} data-testid="lab-telemetry">
          State: <strong>{telemetry.activeState}</strong> | H-01 x=
          <code>{telemetry.hX}</code> | R-02 x=<code>{telemetry.rX}</code> | R
          innerStem x=<code>{telemetry.rInnerX}</code> | Playing:{" "}
          <code>{String(isPlaying)}</code> | ReducedMotion:{" "}
          <code>{String(reducedMotion)}</code>
        </p>
      </div>

      {/* Live Interactive Stage (Views B/C/D/E/I) */}
      <div className={styles.stageCard} data-testid="live-motion-stage">
        <svg
          viewBox={M02_SOURCE.viewBox}
          className={styles.liveSvg}
          role="img"
          aria-label="Interactive H and R spine separation specimen"
          data-testid="live-motion-svg"
        >
          {/* S0 Authoritative Original Rest */}
          <g ref={s0GroupRef} data-testid="s0-group">
            <path d={M02_SOURCE.outerPath} fill={M02_SOURCE.fills.ivory} />
            <path d={M02_SOURCE.counterPath} fill={M02_SOURCE.fills.canvas} />
            <rect
              x={M02_SOURCE.crossbar.x}
              y={M02_SOURCE.crossbar.y}
              width={M02_SOURCE.crossbar.width}
              height={M02_SOURCE.crossbar.height}
              fill={M02_SOURCE.fills.brass}
            />
          </g>

          {/* S1/S2 Transformable Independent H-01 & R-02 */}
          <g
            ref={s1GroupRef}
            data-testid="s1-group"
            style={{ display: "none" }}
          >
            <g
              ref={hGroupRef}
              transform="translate(73, 37)"
              data-instance-id="H-01"
              data-anchor="m02-h"
            >
              <path d={H01_SPEC.ivoryPath} fill={M02_SOURCE.fills.ivory} />
              <rect
                x={H01_SPEC.crossbar.x}
                y={H01_SPEC.crossbar.y}
                width={H01_SPEC.crossbar.width}
                height={H01_SPEC.crossbar.height}
                fill={M02_SOURCE.fills.brass}
                data-accent="m02-crossbar"
              />
            </g>
            <g
              ref={rGroupRef}
              transform="translate(134, 37)"
              data-instance-id="R-02"
              data-anchor="m02-r"
            >
              <path
                ref={rPathRef}
                d={buildInterpolatedROuterPath(0)}
                fill={M02_SOURCE.fills.ivory}
                fillRule={counterMode === "transparent" ? "evenodd" : undefined}
                data-testid="r-animated-path"
              />
              <path
                ref={rCounterRef}
                d={R01_SPEC.counterPathCW}
                fill={M02_SOURCE.fills.canvas}
                data-testid="r-painted-counter"
              />
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}
