export type MotionMode = "full" | "adaptive" | "reduced";

export interface MotionEnvironment {
  prefersReducedMotion: boolean;
  viewportWidth: number;
  coarsePointer: boolean;
}

/**
 * Resolve responsive motion mode per RM-1.0:
 * - Reduced preference always wins
 * - Adaptive on mobile/tablet (<1024px) or coarse pointer
 * - Full Cinematic on desktop fine-pointer without reduced-motion preference
 */
export function resolveMotionMode(env: MotionEnvironment): MotionMode {
  if (env.prefersReducedMotion) {
    return "reduced";
  }
  if (env.viewportWidth < 1024 || env.coarsePointer) {
    return "adaptive";
  }
  return "full";
}
