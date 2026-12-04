import {
  ENVIRONMENT_FRAGMENT_SHADER,
  ENVIRONMENT_VERTEX_SHADER,
} from "./shaders/environment.glsl";
import {
  applyPointerImpulse,
  createDeformationGrid,
  stepDeformationGrid,
  type DeformationGrid,
} from "./simulation";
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

/**
 * Optimized native WebGL2 renderer for BG-A Magnetic Carbon Surface.
 * Single context, single rAF owner, idle suspension, and full resource disposal.
 */
export function createReactiveEnvironmentRenderer(
  opts: ReactiveRendererOptions
): ReactiveRendererHandle {
  const { canvas } = opts;
  let policy = { ...opts.policy };

  let gl: WebGL2RenderingContext | null = null;
  let program: WebGLProgram | null = null;
  let vao: WebGLVertexArrayObject | null = null;
  let fieldTex: WebGLTexture | null = null;
  let grid: DeformationGrid = createDeformationGrid(
    policy.gridCols,
    policy.gridRows
  );

  let uniforms: Record<string, WebGLUniformLocation | null> = {};
  let rafId: number | null = null;
  let lastTime = 0;
  let currentChapter = opts.getChapterTarget();
  let lastScrollY = typeof window !== "undefined" ? window.scrollY : 0;
  let maxEnergy = 0;
  let dpr = 1;
  let isDisposed = false;
  let webglReady = false;

  const cleanupGlResources = () => {
    if (!gl) return;
    if (fieldTex) gl.deleteTexture(fieldTex);
    if (vao) gl.deleteVertexArray(vao);
    if (program) gl.deleteProgram(program);
    fieldTex = null;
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
      uField: gl.getUniformLocation(prog, "uField"),
      uResolution: gl.getUniformLocation(prog, "uResolution"),
      uTexelSize: gl.getUniformLocation(prog, "uTexelSize"),
      uChapter: gl.getUniformLocation(prog, "uChapter"),
      uScrollY: gl.getUniformLocation(prog, "uScrollY"),
    };

    vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    fieldTex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, fieldTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      grid.cols,
      grid.rows,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      grid.rgbaBuffer
    );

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
    if (!gl || !program || !vao || !fieldTex) return;

    gl.useProgram(program);
    gl.bindVertexArray(vao);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, fieldTex);
    gl.texSubImage2D(
      gl.TEXTURE_2D,
      0,
      0,
      0,
      grid.cols,
      grid.rows,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      grid.rgbaBuffer
    );

    gl.uniform1i(uniforms.uField, 0);
    gl.uniform2f(uniforms.uResolution, canvas.width, canvas.height);
    gl.uniform2f(uniforms.uTexelSize, 1 / grid.cols, 1 / grid.rows);
    gl.uniform1f(uniforms.uChapter, currentChapter);
    gl.uniform1f(uniforms.uScrollY, lastScrollY);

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

    const dt = lastTime > 0 ? (now - lastTime) / 1000 : 0.016;
    lastTime = now;

    const targetChapter = opts.getChapterTarget();
    const chapterDelta = targetChapter - currentChapter;
    currentChapter += chapterDelta * Math.min(1, dt * 8.5);
    lastScrollY = window.scrollY;

    maxEnergy = policy.staticOnly
      ? 0
      : stepDeformationGrid(grid, dt, MAGNETIC_CARBON_DEFAULTS.recovery);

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
      lastScrollY = window.scrollY;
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
      const gridChanged =
        nextPolicy.gridCols !== policy.gridCols ||
        nextPolicy.gridRows !== policy.gridRows;
      const dprChanged = nextPolicy.dprCap !== policy.dprCap;
      policy = { ...nextPolicy };

      if (gridChanged && gl && fieldTex) {
        grid = createDeformationGrid(policy.gridCols, policy.gridRows);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, fieldTex);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          grid.cols,
          grid.rows,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          grid.rgbaBuffer
        );
      }

      if (dprChanged) resize();
      drawFrame();
      wake();
    },
    injectImpulse(nx, ny, dx, dy) {
      if (policy.staticOnly || !webglReady) return;
      applyPointerImpulse(grid, {
        nx,
        ny,
        dx,
        dy,
        aspect: canvas.width / Math.max(canvas.height, 1),
        radius: MAGNETIC_CARBON_DEFAULTS.radius,
        intensity: MAGNETIC_CARBON_DEFAULTS.intensity,
      });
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
