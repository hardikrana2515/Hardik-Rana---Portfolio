"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import {
  getPreviewAsset,
  type PreviewAsset,
  type PreviewScene,
  type ProjectPreviewConfig,
  type TransitionPersonality,
} from "@/lib/preview-media";
import type { MotionMode } from "@/motion/policy";
import { BrowserFrame } from "./BrowserFrame";
import { FeaturePresentation } from "./FeaturePresentation";
import { MediaInspector } from "./MediaInspector";
import { SmartphoneFrame } from "./SmartphoneFrame";
import styles from "./ProjectPreviewStage.module.css";

let flipRegistered = false;
function ensureFlipRegistered() {
  if (typeof window === "undefined" || flipRegistered) return;
  gsap.registerPlugin(Flip);
  flipRegistered = true;
}

const DECODED_CACHE = new Set<string>();

async function decodeImageWithTimeout(
  src: string,
  timeoutMs = 200
): Promise<void> {
  if (typeof window === "undefined" || DECODED_CACHE.has(src)) return;
  await new Promise<void>((resolve) => {
    const img = new Image();
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      DECODED_CACHE.add(src);
      resolve();
    };
    const timer = window.setTimeout(finish, timeoutMs);
    img.onload = () => {
      window.clearTimeout(timer);
      if (typeof img.decode === "function") {
        img.decode().then(finish).catch(finish);
      } else {
        finish();
      }
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      finish();
    };
    img.src = src;
  });
}

function getClipRevealKeyframes(
  personality: TransitionPersonality,
  direction: 1 | -1
): { fromClip: string; toClip: string; duration: number; ease: string } {
  if (personality === "nuvora") {
    return {
      fromClip:
        direction === 1
          ? "polygon(0% 0%, 10% 0%, 0% 100%, 0% 100%)"
          : "polygon(90% 0%, 100% 0%, 100% 100%, 100% 100%)",
      toClip: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
      duration: 0.52,
      ease: "power3.inOut",
    };
  }
  if (personality === "talkyy") {
    return {
      fromClip:
        direction === 1
          ? "polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)"
          : "polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)",
      toClip: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
      duration: 0.48,
      ease: "power3.out",
    };
  }
  // Wordloom: editorial vertical folio curtain
  return {
    fromClip: direction === 1 ? "inset(0% 0% 100% 0%)" : "inset(100% 0% 0% 0%)",
    toClip: "inset(0% 0% 0% 0%)",
    duration: 0.58,
    ease: "power2.inOut",
  };
}

export interface ProjectPreviewStageProps {
  config: ProjectPreviewConfig;
  mode: MotionMode;
}

export function ProjectPreviewStage({
  config,
  mode,
}: ProjectPreviewStageProps) {
  const uniqueMaskPrefix = useId().replace(/:/g, "");
  const primaryMaskId = `${uniqueMaskPrefix}-primary-mask`;
  const secondaryMaskId = `${uniqueMaskPrefix}-secondary-mask`;
  const svgPrimaryMaskRef = useRef<SVGMaskElement>(null);
  const svgSecondaryMaskRef = useRef<SVGMaskElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [outgoingPrimary, setOutgoingPrimary] = useState<PreviewAsset | null>(
    null
  );
  const [outgoingSecondary, setOutgoingSecondary] =
    useState<PreviewAsset | null>(null);
  const [callMode, setCallMode] = useState<"video" | "voice">("video");
  const [outgoingCallAsset, setOutgoingCallAsset] =
    useState<PreviewAsset | null>(null);

  const [inspectedAsset, setInspectedAsset] = useState<PreviewAsset | null>(
    null
  );
  const [restoreFocusEl, setRestoreFocusEl] = useState<HTMLElement | null>(
    null
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const primaryIncomingRef = useRef<HTMLDivElement>(null);
  const secondaryIncomingRef = useRef<HTMLDivElement>(null);
  const callIncomingRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const flipStateRef = useRef<Flip.FlipState | null>(null);
  const activeTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const activeFlipRef = useRef<gsap.core.Timeline | null>(null);
  const directionRef = useRef<1 | -1>(1);
  const transitionTokenRef = useRef(0);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  const scenes = config.scenes;
  const activeScene: PreviewScene = scenes[activeIndex] ?? scenes[0];
  const primaryAsset = getPreviewAsset(activeScene.primaryAssetId);
  const secondaryAsset = activeScene.secondaryAssetId
    ? getPreviewAsset(activeScene.secondaryAssetId)
    : null;

  // Selective adjacent preloading
  useEffect(() => {
    const adjacent = [scenes[activeIndex - 1], scenes[activeIndex + 1]].filter(
      Boolean
    ) as PreviewScene[];
    for (const s of adjacent) {
      const a1 = getPreviewAsset(s.primaryAssetId);
      void decodeImageWithTimeout(a1.src, 350);
      if (s.secondaryAssetId) {
        const a2 = getPreviewAsset(s.secondaryAssetId);
        void decodeImageWithTimeout(a2.src, 350);
      }
    }
  }, [activeIndex, scenes]);

  // Cleanup active animations on unmount
  useEffect(() => {
    return () => {
      activeTimelineRef.current?.kill();
      activeFlipRef.current?.kill();
    };
  }, []);

  const switchToScene = useCallback(
    async (nextIdx: number) => {
      if (nextIdx < 0 || nextIdx >= scenes.length || nextIdx === activeIndex) {
        return;
      }

      const token = ++transitionTokenRef.current;
      const nextScene = scenes[nextIdx];
      const nextPrimary = getPreviewAsset(nextScene.primaryAssetId);
      const nextSecondary = nextScene.secondaryAssetId
        ? getPreviewAsset(nextScene.secondaryAssetId)
        : null;

      // Pre-decode incoming media before starting transition
      await Promise.all([
        decodeImageWithTimeout(nextPrimary.src, 180),
        nextSecondary
          ? decodeImageWithTimeout(nextSecondary.src, 180)
          : Promise.resolve(),
      ]);

      // Latest intent wins
      if (token !== transitionTokenRef.current) return;

      // Interrupt any active transition cleanly
      activeTimelineRef.current?.kill();
      activeFlipRef.current?.kill();

      const direction: 1 | -1 = nextIdx > activeIndex ? 1 : -1;
      directionRef.current = direction;

      if (mode !== "reduced" && stageRef.current) {
        ensureFlipRegistered();
        const flipTargets =
          stageRef.current.querySelectorAll<HTMLElement>("[data-flip-id]");
        if (flipTargets.length > 0) {
          flipStateRef.current = Flip.getState(flipTargets);
        }

        const prevScene = scenes[activeIndex];
        const prevPrimary = getPreviewAsset(prevScene.primaryAssetId);
        const prevSecondary = prevScene.secondaryAssetId
          ? getPreviewAsset(prevScene.secondaryAssetId)
          : null;

        setOutgoingPrimary(
          prevPrimary.id !== nextPrimary.id ? prevPrimary : null
        );
        setOutgoingSecondary(
          prevSecondary &&
            nextSecondary &&
            prevSecondary.id !== nextSecondary.id
            ? prevSecondary
            : null
        );
      } else {
        flipStateRef.current = null;
        setOutgoingPrimary(null);
        setOutgoingSecondary(null);
      }

      setActiveIndex(nextIdx);
    },
    [activeIndex, mode, scenes]
  );

  // Run Flip + Directional Clip-Path Reveal after React commits new scene layout
  useLayoutEffect(() => {
    if (mode === "reduced") {
      flipStateRef.current = null;
      return;
    }

    const stage = stageRef.current;
    if (!stage) return;

    const flipState = flipStateRef.current;
    flipStateRef.current = null;

    const { fromClip, toClip, duration, ease } = getClipRevealKeyframes(
      config.personality,
      directionRef.current
    );

    const animDuration = mode === "adaptive" ? duration * 0.72 : duration;

    if (flipState) {
      ensureFlipRegistered();
      activeFlipRef.current = Flip.from(flipState, {
        duration: animDuration,
        ease,
        nested: true,
        prune: true,
        simple: true,
        onComplete: () => {
          activeFlipRef.current = null;
        },
      });
    }

    const targets = [
      primaryIncomingRef.current,
      secondaryIncomingRef.current,
    ].filter(Boolean) as HTMLDivElement[];

    if (targets.length > 0) {
      const primaryMaskCells =
        svgPrimaryMaskRef.current?.querySelectorAll("rect");
      const secondaryMaskCells =
        svgSecondaryMaskRef.current?.querySelectorAll("rect");

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(targets, { clearProps: "clipPath,transform,opacity,mask" });
          if (primaryMaskCells) {
            gsap.set(primaryMaskCells, { scaleX: 1, scaleY: 1 });
          }
          if (secondaryMaskCells) {
            gsap.set(secondaryMaskCells, { scaleX: 1, scaleY: 1 });
          }
          setOutgoingPrimary(null);
          setOutgoingSecondary(null);
          activeTimelineRef.current = null;
        },
      });

      const moveOffset = mode === "adaptive" ? 0 : directionRef.current * 14;

      if (primaryIncomingRef.current && primaryMaskCells?.length) {
        primaryIncomingRef.current.style.mask = `url(#${primaryMaskId})`;
        primaryIncomingRef.current.style.webkitMask = `url(#${primaryMaskId})`;
        tl.fromTo(
          primaryMaskCells,
          config.personality === "wordloom"
            ? {
                scaleY: 0,
                transformOrigin:
                  directionRef.current === 1 ? "top center" : "bottom center",
              }
            : {
                scaleX: 0,
                transformOrigin:
                  directionRef.current === 1 ? "left center" : "right center",
              },
          {
            scaleX: 1,
            scaleY: 1,
            duration: animDuration * 0.88,
            ease,
            stagger: {
              each: 0.015,
              from: directionRef.current === 1 ? "start" : "end",
            },
          },
          0
        );
      }

      if (secondaryIncomingRef.current && secondaryMaskCells?.length) {
        secondaryIncomingRef.current.style.mask = `url(#${secondaryMaskId})`;
        secondaryIncomingRef.current.style.webkitMask = `url(#${secondaryMaskId})`;
        tl.fromTo(
          secondaryMaskCells,
          { scaleY: 0, transformOrigin: "bottom center" },
          {
            scaleY: 1,
            duration: animDuration * 0.85,
            ease,
            stagger: { each: 0.014, from: "start" },
          },
          0.04
        );
      }

      if (config.personality === "wordloom") {
        tl.fromTo(
          targets,
          { clipPath: fromClip, y: moveOffset, opacity: 0.92 },
          {
            clipPath: toClip,
            y: 0,
            opacity: 1,
            duration: animDuration,
            ease,
            stagger: 0.06,
          },
          0
        );
      } else {
        tl.fromTo(
          targets,
          { clipPath: fromClip, x: moveOffset, scale: 1.025 },
          {
            clipPath: toClip,
            x: 0,
            scale: 1,
            duration: animDuration,
            ease,
            stagger: 0.05,
          },
          0
        );
      }

      activeTimelineRef.current = tl;
    }
  }, [activeIndex, config.personality, mode, primaryMaskId, secondaryMaskId]);

  // Geometric convergence transition inside Talkyy Calling Switcher
  const switchCallMode = useCallback(
    async (nextCallMode: "video" | "voice") => {
      if (nextCallMode === callMode) return;
      const outgoing = getPreviewAsset(
        callMode === "video" ? "talkyy-group-call" : "talkyy-voice-call"
      );
      const incoming = getPreviewAsset(
        nextCallMode === "video" ? "talkyy-group-call" : "talkyy-voice-call"
      );
      await decodeImageWithTimeout(incoming.src, 160);

      if (mode !== "reduced") {
        setOutgoingCallAsset(outgoing);
      }
      setCallMode(nextCallMode);
    },
    [callMode, mode]
  );

  useLayoutEffect(() => {
    if (activeScene.composition !== "calling-switcher" || mode === "reduced") {
      return;
    }
    const el = callIncomingRef.current;
    if (!el) return;

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(el, { clearProps: "clipPath,transform" });
        setOutgoingCallAsset(null);
      },
    });
    tl.fromTo(
      el,
      {
        clipPath: "polygon(50% 0%, 50% 0%, 50% 100%, 50% 100%)",
        scale: 1.02,
      },
      {
        clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
        scale: 1,
        duration: mode === "adaptive" ? 0.34 : 0.46,
        ease: "power3.inOut",
      }
    );
    return () => {
      tl.kill();
    };
  }, [callMode, activeScene.composition, mode]);

  const handleInspect = useCallback(
    (asset: PreviewAsset, triggerEl: HTMLButtonElement | null) => {
      setRestoreFocusEl(triggerEl);
      setInspectedAsset(asset);
    },
    []
  );

  const handleTabKeyDown = useCallback(
    (e: React.KeyboardEvent, idx: number) => {
      let targetIdx: number | null = null;
      if (e.key === "ArrowRight") {
        targetIdx = (idx + 1) % scenes.length;
      } else if (e.key === "ArrowLeft") {
        targetIdx = (idx - 1 + scenes.length) % scenes.length;
      } else if (e.key === "Home") {
        targetIdx = 0;
      } else if (e.key === "End") {
        targetIdx = scenes.length - 1;
      }
      if (targetIdx !== null) {
        e.preventDefault();
        tabRefs.current[targetIdx]?.focus();
        void switchToScene(targetIdx);
      }
    },
    [scenes.length, switchToScene]
  );

  // Horizontal swipe gesture (never captures vertical scrolling)
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") return;
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (!swipeStartRef.current) return;
    const dx = e.clientX - swipeStartRef.current.x;
    const dy = e.clientY - swipeStartRef.current.y;
    swipeStartRef.current = null;

    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0 && activeIndex < scenes.length - 1) {
        void switchToScene(activeIndex + 1);
      } else if (dx > 0 && activeIndex > 0) {
        void switchToScene(activeIndex - 1);
      }
    }
  };

  const callActiveAsset = getPreviewAsset(
    callMode === "video" ? "talkyy-group-call" : "talkyy-voice-call"
  );

  return (
    <div
      className={styles.stageRoot}
      data-preview-stage={config.projectId}
      data-active-scene={activeScene.id}
    >
      <svg
        width={0}
        height={0}
        style={{ position: "absolute", pointerEvents: "none" }}
        aria-hidden="true"
      >
        <defs>
          <mask
            ref={svgPrimaryMaskRef}
            id={primaryMaskId}
            maskUnits="objectBoundingBox"
            maskContentUnits="objectBoundingBox"
          >
            {Array.from({ length: 18 }, (_, i) => {
              const col = i % 6;
              const row = Math.floor(i / 6);
              return (
                <rect
                  key={i}
                  x={col / 6}
                  y={row / 3}
                  width={1 / 6 + 0.008}
                  height={1 / 3 + 0.008}
                  fill="#ffffff"
                />
              );
            })}
          </mask>
          <mask
            ref={svgSecondaryMaskRef}
            id={secondaryMaskId}
            maskUnits="objectBoundingBox"
            maskContentUnits="objectBoundingBox"
          >
            {Array.from({ length: 12 }, (_, i) => {
              const col = i % 4;
              const row = Math.floor(i / 4);
              return (
                <rect
                  key={i}
                  x={col / 4}
                  y={row / 3}
                  width={1 / 4 + 0.008}
                  height={1 / 3 + 0.008}
                  fill="#ffffff"
                />
              );
            })}
          </mask>
        </defs>
      </svg>
      {/* Editorial Mode Navigation */}
      <div className={styles.navBar}>
        <div
          className={styles.modeList}
          role="tablist"
          aria-label={`${config.projectId} exhibition modes`}
        >
          {scenes.map((scene, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={scene.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                id={`${config.projectId}-tab-${scene.id}`}
                aria-selected={isSelected}
                aria-controls={`${config.projectId}-tabpanel`}
                tabIndex={isSelected ? 0 : -1}
                className={isSelected ? styles.modeTabActive : styles.modeTab}
                onClick={() => void switchToScene(idx)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
              >
                <span className={styles.modeIndex}>{scene.indexLabel}</span>
                <span>{scene.label}</span>
              </button>
            );
          })}
        </div>

        <div className={styles.stepControls}>
          <button
            type="button"
            className={styles.stepBtn}
            aria-label={`Previous ${config.projectId} view`}
            disabled={activeIndex === 0}
            onClick={() => void switchToScene(activeIndex - 1)}
          >
            ←
          </button>
          <span className={styles.stepCounter} aria-live="polite">
            {activeIndex + 1}/{scenes.length}
          </span>
          <button
            type="button"
            className={styles.stepBtn}
            aria-label={`Next ${config.projectId} view`}
            disabled={activeIndex === scenes.length - 1}
            onClick={() => void switchToScene(activeIndex + 1)}
          >
            →
          </button>
        </div>
      </div>

      {/* Stage Canvas */}
      <div
        ref={stageRef}
        id={`${config.projectId}-tabpanel`}
        role="tabpanel"
        aria-labelledby={`${config.projectId}-tab-${activeScene.id}`}
        className={styles.stageCanvas}
        data-composition={activeScene.composition}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        {activeScene.composition === "spatial-duo" && secondaryAsset ? (
          <div className={`${styles.compositionGrid} ${styles.compSpatialDuo}`}>
            <div
              className={styles.spatialDesktop}
              data-flip-id={`${config.projectId}-desktop`}
            >
              <BrowserFrame
                deviceId={activeScene.primaryDeviceId}
                asset={primaryAsset}
                outgoingAsset={outgoingPrimary}
                urlHint={activeScene.urlHint}
                onInspect={handleInspect}
                incomingRef={primaryIncomingRef}
              />
            </div>
            <div
              className={styles.spatialMobile}
              data-flip-id={`${config.projectId}-mobile`}
            >
              <SmartphoneFrame
                deviceId={activeScene.secondaryDeviceId ?? "mobile"}
                asset={secondaryAsset}
                outgoingAsset={outgoingSecondary}
                onInspect={handleInspect}
                incomingRef={secondaryIncomingRef}
              />
            </div>
          </div>
        ) : null}

        {activeScene.composition === "desktop-focus" ? (
          <div
            className={`${styles.compositionGrid} ${styles.compDesktopFocus}`}
          >
            <div data-flip-id={`${config.projectId}-desktop`}>
              <BrowserFrame
                deviceId={activeScene.primaryDeviceId}
                asset={primaryAsset}
                outgoingAsset={outgoingPrimary}
                urlHint={activeScene.urlHint}
                onInspect={handleInspect}
                incomingRef={primaryIncomingRef}
              />
            </div>
          </div>
        ) : null}

        {activeScene.composition === "mobile-focus" ? (
          <div
            className={`${styles.compositionGrid} ${styles.compMobileFocus}`}
          >
            <div
              className={styles.mobileSolo}
              data-flip-id={`${config.projectId}-mobile`}
            >
              <SmartphoneFrame
                deviceId={activeScene.primaryDeviceId}
                asset={primaryAsset}
                outgoingAsset={outgoingPrimary}
                onInspect={handleInspect}
                incomingRef={primaryIncomingRef}
              />
            </div>
          </div>
        ) : null}

        {activeScene.composition === "mobile-pair" && secondaryAsset ? (
          <div className={`${styles.compositionGrid} ${styles.compMobilePair}`}>
            <div className={styles.mobilePairItem}>
              {activeScene.primaryRoleLabel ? (
                <p className={styles.roleLabel}>
                  {activeScene.primaryRoleLabel}
                </p>
              ) : null}
              <div data-flip-id={`${config.projectId}-mobile-alt`}>
                <SmartphoneFrame
                  deviceId={activeScene.primaryDeviceId}
                  asset={primaryAsset}
                  outgoingAsset={outgoingPrimary}
                  onInspect={handleInspect}
                  incomingRef={primaryIncomingRef}
                />
              </div>
            </div>
            <div className={styles.mobilePairItem}>
              {activeScene.secondaryRoleLabel ? (
                <p className={styles.roleLabel}>
                  {activeScene.secondaryRoleLabel}
                </p>
              ) : null}
              <div data-flip-id={`${config.projectId}-mobile`}>
                <SmartphoneFrame
                  deviceId={activeScene.secondaryDeviceId ?? "mobile-2"}
                  asset={secondaryAsset}
                  outgoingAsset={outgoingSecondary}
                  onInspect={handleInspect}
                  incomingRef={secondaryIncomingRef}
                />
              </div>
            </div>
          </div>
        ) : null}

        {activeScene.composition === "analytics-layered" && secondaryAsset ? (
          <div
            className={`${styles.compositionGrid} ${styles.compAnalyticsLayered}`}
          >
            <FeaturePresentation
              deviceId={activeScene.primaryDeviceId}
              asset={primaryAsset}
              badge="Token Usage Analytics"
              mode="exact"
              outgoingAsset={outgoingPrimary}
              onInspect={handleInspect}
              incomingRef={primaryIncomingRef}
            />
            <FeaturePresentation
              deviceId={activeScene.secondaryDeviceId ?? "quota"}
              asset={secondaryAsset}
              badge="Daily & Monthly Quota Ledger"
              mode="exact"
              outgoingAsset={outgoingSecondary}
              onInspect={handleInspect}
              incomingRef={secondaryIncomingRef}
            />
          </div>
        ) : null}

        {activeScene.composition === "dual-client" ? (
          <div
            className={`${styles.compositionGrid} ${styles.compSingleFeature}`}
          >
            <FeaturePresentation
              deviceId={activeScene.primaryDeviceId}
              asset={primaryAsset}
              badge={activeScene.primaryRoleLabel ?? "Dual-Client Bridge"}
              mode="dual-client"
              outgoingAsset={outgoingPrimary}
              onInspect={handleInspect}
              incomingRef={primaryIncomingRef}
            />
          </div>
        ) : null}

        {activeScene.composition === "feature-pair" && secondaryAsset ? (
          <div
            className={`${styles.compositionGrid} ${styles.compFeaturePair}`}
          >
            <FeaturePresentation
              deviceId={activeScene.primaryDeviceId}
              asset={primaryAsset}
              badge={activeScene.primaryRoleLabel ?? primaryAsset.caption}
              mode="exact"
              outgoingAsset={outgoingPrimary}
              onInspect={handleInspect}
              incomingRef={primaryIncomingRef}
            />
            <FeaturePresentation
              deviceId={activeScene.secondaryDeviceId ?? "feature-2"}
              asset={secondaryAsset}
              badge={activeScene.secondaryRoleLabel ?? secondaryAsset.caption}
              mode="exact"
              outgoingAsset={outgoingSecondary}
              onInspect={handleInspect}
              incomingRef={secondaryIncomingRef}
            />
          </div>
        ) : null}

        {activeScene.composition === "feature-folio" ? (
          <div
            className={`${styles.compositionGrid} ${styles.compSingleFeature}`}
          >
            <FeaturePresentation
              deviceId={activeScene.primaryDeviceId}
              asset={primaryAsset}
              badge={primaryAsset.caption}
              mode="folio"
              onInspect={handleInspect}
              incomingRef={primaryIncomingRef}
            />
          </div>
        ) : null}

        {activeScene.composition === "calling-switcher" ? (
          <div className={styles.callContainer}>
            <div className={styles.callTopBar}>
              <div
                className={styles.callSwitchGroup}
                role="group"
                aria-label="Talkyy call interface mode"
              >
                <button
                  type="button"
                  className={
                    callMode === "video"
                      ? styles.callSwitchBtnActive
                      : styles.callSwitchBtn
                  }
                  aria-pressed={callMode === "video"}
                  onClick={() => void switchCallMode("video")}
                >
                  Group Video Call
                </button>
                <button
                  type="button"
                  className={
                    callMode === "voice"
                      ? styles.callSwitchBtnActive
                      : styles.callSwitchBtn
                  }
                  aria-pressed={callMode === "voice"}
                  onClick={() => void switchCallMode("voice")}
                >
                  Group Voice Call
                </button>
              </div>

              <span className={styles.callStatus}>
                {callMode === "video"
                  ? "CAMERA-OFF ROOM STATE · WEBRTC"
                  : "AUDIO ROOM STATE · WEBRTC"}
              </span>
            </div>

            <div
              className={styles.callViewport}
              style={{
                aspectRatio: `${callActiveAsset.width} / ${callActiveAsset.height}`,
              }}
            >
              {outgoingCallAsset ? (
                <div className={styles.callLayerOutgoing} aria-hidden="true">
                  <img
                    src={outgoingCallAsset.src}
                    alt=""
                    width={outgoingCallAsset.width}
                    height={outgoingCallAsset.height}
                    className={styles.callImg}
                  />
                </div>
              ) : null}

              <div ref={callIncomingRef} className={styles.callLayerIncoming}>
                <img
                  src={callActiveAsset.src}
                  alt={callActiveAsset.alt}
                  width={callActiveAsset.width}
                  height={callActiveAsset.height}
                  className={styles.callImg}
                />
              </div>

              <button
                type="button"
                className={styles.callInspectBtn}
                aria-label={`Inspect ${callActiveAsset.caption} full size`}
                onClick={(e) => handleInspect(callActiveAsset, e.currentTarget)}
              >
                <span aria-hidden="true">⤢</span>
                <span>Inspect</span>
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* Active Scene Description */}
      <div className={styles.captionBar}>
        <p className={styles.sceneTitle}>
          {activeScene.indexLabel} · {activeScene.title}
        </p>
        <p className={styles.sceneDesc}>{activeScene.description}</p>
      </div>

      <MediaInspector
        asset={inspectedAsset}
        onClose={() => setInspectedAsset(null)}
        restoreFocusTo={restoreFocusEl}
      />
    </div>
  );
}
