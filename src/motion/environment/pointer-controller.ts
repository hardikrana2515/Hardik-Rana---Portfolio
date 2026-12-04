export interface PointerControllerCallbacks {
  onImpulse: (nx: number, ny: number, dx: number, dy: number) => void;
  onScrollVelocity: (ny: number, dy: number) => void;
}

export interface PointerControllerHandle {
  updateOptions: (opts: {
    allowPointer: boolean;
    allowScrollImpulse: boolean;
  }) => void;
  dispose: () => void;
}

/**
 * Tracks viewport-normalized pointer velocity (desktop fine-pointer)
 * and passive scroll-velocity impulses (adaptive mobile) without blocking scroll.
 */
export function createEnvironmentPointerController(
  callbacks: PointerControllerCallbacks,
  initialOpts: { allowPointer: boolean; allowScrollImpulse: boolean }
): PointerControllerHandle {
  let opts = { ...initialOpts };
  let lastX = 0;
  let lastY = 0;
  let hasLastPointer = false;
  let lastScrollY = typeof window !== "undefined" ? window.scrollY : 0;

  const onPointerMove = (e: PointerEvent) => {
    if (!opts.allowPointer) return;
    if (e.pointerType === "touch") return;

    const w = Math.max(window.innerWidth, 1);
    const h = Math.max(window.innerHeight, 1);
    const nx = Math.max(0, Math.min(1, e.clientX / w));
    const ny = Math.max(0, Math.min(1, e.clientY / h));

    if (!hasLastPointer) {
      lastX = nx;
      lastY = ny;
      hasLastPointer = true;
      callbacks.onImpulse(nx, ny, 0, 0);
      return;
    }

    const dx = nx - lastX;
    const dy = ny - lastY;
    lastX = nx;
    lastY = ny;
    callbacks.onImpulse(nx, ny, dx, dy);
  };

  const onPointerLeave = () => {
    hasLastPointer = false;
  };

  const onScroll = () => {
    const curY = window.scrollY;
    const deltaPx = curY - lastScrollY;
    lastScrollY = curY;
    if (!opts.allowScrollImpulse) return;
    const h = Math.max(window.innerHeight, 1);
    const dyNorm = Math.max(-0.06, Math.min(0.06, deltaPx / h));
    if (Math.abs(dyNorm) > 0.001) {
      callbacks.onScrollVelocity(0.5, dyNorm * 0.65);
    }
  };

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  document.addEventListener("mouseleave", onPointerLeave, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });

  return {
    updateOptions(next) {
      opts = { ...next };
      if (!opts.allowPointer) {
        hasLastPointer = false;
      }
    },
    dispose() {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
    },
  };
}
