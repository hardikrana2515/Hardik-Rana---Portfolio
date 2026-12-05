import {
  ENVIRONMENT_FRAGMENT_SHADER,
  ENVIRONMENT_VERTEX_SHADER,
} from "./shaders/environment.glsl";
import {
  MAGNETIC_CARBON_DEFAULTS,
  type EnvironmentPerformancePolicy,
} from "./types";

export interface ReactiveRendererOptions {
  canvas: HTMLCanvasElement;
  policy: EnvironmentPerformancePolicy;
  getChapterTarget: () => number;
}

export interface ReactiveRendererHandle {
  updatePolicy: (nextPolicy: EnvironmentPerformancePolicy) => void;
  injectImpulse: (nx: number, ny: number, dx: number, dy: number) => void;
  wake: () => void;
  dispose: () => void;
}

interface DomeNode {
  x: number;
  y: number;
  sigma: number;
  amp: number;
}

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

const MAX_DOMES = 6;

/**
 * Optimized native WebGL2 renderer for BG-A Magnetic Carbon Surface.
 * Evaluates exact per-pixel C-infinity analytical dome normals for razor-sharp,
 * artifact-free metallic Brass curvature highlights.
 */
export function createReactiveEnvironmentRenderer(
  opts: ReactiveRendererOptions
): ReactiveRendererHandle {
  const { canvas } = opts;
  let policy = { ...opts.policy };

  let gl: WebGL2RenderingContext | null = null;
  let program: WebGLProgram | null = null;
  let vao: WebGLVertexArrayObject | null = null;

  const domes: DomeNode[] = Array.from({ length: MAX_DOMES }, () => ({
    x: 0.5,
    y: 0.5,
    sigma: 0.065,
    amp: 0,
  }));
  const domeFlat = new Float32Array(MAX_DOMES * 4);
  let headIdx = 0;
  let lastStampX = -1;
  let lastStampY = -1;

  // Smooth spring-tracked primary dome under active pointer
  const activePos = { x: 0.5, y: 0.5, vx: 0, vy: 0, amp: 0, targetAmp: 0 };

  let uniforms: Record<string, WebGLUniformLocation | null> = {};
  let rafId: number | null = null;
  let lastTime = 0;
  let currentChapter = opts.getChapterTarget();
  let dpr = 1;
  let isDisposed = false;
  let webglReady = false;

  const cleanupGlResources = () => {
    if (!gl) return;
    if (vao) gl.deleteVertexArray(vao);
    if (program) gl.deleteProgram(program);
    vao = null;
    program = null;
  };

  const initGl = (): boolean => {
    const context = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });
    if (!context) return false;
    gl = context;

    const vs = compileShader(gl, gl.VERTEX_SHADER, ENVIRONMENT_VERTEX_SHADER);
    const fs = compileShader(
      gl,
      gl.FRAGMENT_SHADER,
      ENVIRONMENT_FRAGMENT_SHADER
    );
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      return false;
    }

    const prog = gl.createProgram();
    if (!prog) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return false;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return false;
    }
    program = prog;

    uniforms = {
      uDomes: gl.getUniformLocation(prog, "uDomes[0]"),
      uVelocity: gl.getUniformLocation(prog, "uVelocity"),
      uResolution: gl.getUniformLocation(prog, "uResolution"),
      uChapter: gl.getUniformLocation(prog, "uChapter"),
    };

    vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    webglReady = true;
    return true;
  };

  const resize = () => {
    if (!gl) return;
    const w = Math.max(window.innerWidth, 1);
    const h = Math.max(window.innerHeight, 1);
    dpr = Math.min(window.devicePixelRatio || 1, policy.dprCap);
    const cw = Math.floor(w * dpr);
    const ch = Math.floor(h * dpr);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  const drawFrame = () => {
    if (!gl || !program || !vao) return;

    // Pack primary active dome at index 0 + trailing domes 1..5
    domeFlat[0] = activePos.x;
    domeFlat[1] = activePos.y;
    domeFlat[2] = MAGNETIC_CARBON_DEFAULTS.radius * 0.42;
    domeFlat[3] = activePos.amp;

    for (let i = 1; i < MAX_DOMES; i++) {
      const d = domes[i];
      const o = i * 4;
      domeFlat[o] = d.x;
      domeFlat[o + 1] = d.y;
      domeFlat[o + 2] = d.sigma;
      domeFlat[o + 3] = d.amp;
    }

    gl.useProgram(program);
    gl.bindVertexArray(vao);
    gl.uniform4fv(uniforms.uDomes, domeFlat);
    gl.uniform2f(uniforms.uVelocity, activePos.vx, activePos.vy);
    gl.uniform2f(uniforms.uResolution, canvas.width, canvas.height);
    gl.uniform1f(uniforms.uChapter, currentChapter);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  const stopLoop = () => {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const tick = (now: number) => {
    if (isDisposed || !gl || gl.isContextLost()) {
      rafId = null;
      return;
    }
    if (document.visibilityState !== "visible") {
      rafId = null;
      return;
    }

    const dt = Math.max(
      0.001,
      Math.min(0.05, lastTime > 0 ? (now - lastTime) / 1000 : 0.016)
    );
    lastTime = now;

    const targetChapter = opts.getChapterTarget();
    const chapterDelta = targetChapter - currentChapter;
    currentChapter += chapterDelta * Math.min(1, dt * 8.5);

    // Time-step-independent elastic recovery
    const decay = Math.exp(-3.8 * MAGNETIC_CARBON_DEFAULTS.recovery * dt);
    const trailDecay = Math.exp(-4.8 * MAGNETIC_CARBON_DEFAULTS.recovery * dt);

    activePos.amp *= decay;
    activePos.vx *= decay;
    activePos.vy *= decay;
    if (activePos.amp < 0.002) activePos.amp = 0;

    let maxEnergy = activePos.amp;
    for (let i = 1; i < MAX_DOMES; i++) {
      domes[i].amp *= trailDecay;
      if (domes[i].amp < 0.002) domes[i].amp = 0;
      if (domes[i].amp > maxEnergy) maxEnergy = domes[i].amp;
    }

    drawFrame();

    const settled =
      policy.staticOnly ||
      (maxEnergy < policy.idleEnergyThreshold &&
        Math.abs(chapterDelta) < 0.002);

    if (settled) {
      rafId = null;
      return;
    }

    rafId = window.requestAnimationFrame(tick);
  };

  const wake = () => {
    if (isDisposed || !webglReady) return;
    if (policy.staticOnly) {
      currentChapter = opts.getChapterTarget();
      drawFrame();
      return;
    }
    if (rafId === null && document.visibilityState === "visible") {
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const onContextLost = (e: Event) => {
    e.preventDefault();
    webglReady = false;
    stopLoop();
  };

  const onContextRestored = () => {
    cleanupGlResources();
    if (initGl()) {
      resize();
      wake();
    }
  };

  const onVisibilityChange = () => {
    if (document.visibilityState === "visible") {
      wake();
    } else {
      stopLoop();
    }
  };

  canvas.addEventListener("webglcontextlost", onContextLost);
  canvas.addEventListener("webglcontextrestored", onContextRestored);
  document.addEventListener("visibilitychange", onVisibilityChange);
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", wake, { passive: true });

  if (initGl()) {
    resize();
    drawFrame();
  }

  return {
    updatePolicy(nextPolicy) {
      const dprChanged = nextPolicy.dprCap !== policy.dprCap;
      policy = { ...nextPolicy };
      if (dprChanged) resize();
      drawFrame();
      wake();
    },
    injectImpulse(nx, ny, dx, dy) {
      if (policy.staticOnly || !webglReady) return;
      const speed = Math.hypot(dx, dy);
      activePos.x = nx;
      activePos.y = ny;
      activePos.vx = Math.max(-0.08, Math.min(0.08, dx));
      activePos.vy = Math.max(-0.08, Math.min(0.08, dy));
      activePos.amp = Math.min(
        0.95,
        Math.max(activePos.amp, 0.36 + Math.min(0.55, speed * 9.0))
      );

      // Stamp subtle trailing dome only when pointer moves meaningfully
      if (
        lastStampX < 0 ||
        Math.hypot(nx - lastStampX, ny - lastStampY) > 0.045
      ) {
        headIdx = 1 + (headIdx % (MAX_DOMES - 1));
        domes[headIdx] = {
          x: nx,
          y: ny,
          sigma: MAGNETIC_CARBON_DEFAULTS.radius * 0.38,
          amp: Math.min(0.65, 0.25 + speed * 6.5),
        };
        lastStampX = nx;
        lastStampY = ny;
      }
      wake();
    },
    wake,
    dispose() {
      isDisposed = true;
      stopLoop();
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", wake);
      cleanupGlResources();
      gl = null;
    },
  };
}
