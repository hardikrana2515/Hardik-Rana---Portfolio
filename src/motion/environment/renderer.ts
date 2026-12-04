import { createEngravedAtlasCanvas } from "./engraved-atlas";
import { MATERIAL_PRESETS } from "./material-presets";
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
import type {
  EnvironmentPerformancePolicy,
  EnvironmentTelemetry,
  EnvironmentTreatmentId,
  EnvironmentTuningParams,
} from "./types";

export interface ReactiveRendererOptions {
  canvas: HTMLCanvasElement;
  treatment: EnvironmentTreatmentId;
  tuning: EnvironmentTuningParams;
  policy: EnvironmentPerformancePolicy;
  getChapterTarget: () => number;
  onTelemetry?: (t: EnvironmentTelemetry) => void;
}

export interface ReactiveRendererHandle {
  updateConfig: (next: {
    treatment: EnvironmentTreatmentId;
    tuning: EnvironmentTuningParams;
    policy: EnvironmentPerformancePolicy;
  }) => void;
  injectImpulse: (nx: number, ny: number, dx: number, dy: number) => void;
  wake: () => void;
  getTelemetry: () => EnvironmentTelemetry;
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
 * Shared native WebGL2 environment renderer.
 * Owns single context, single rAF loop with idle suspension, and full disposal.
 */
export function createReactiveEnvironmentRenderer(
  opts: ReactiveRendererOptions
): ReactiveRendererHandle {
  const { canvas } = opts;
  let treatment = opts.treatment;
  let tuning = { ...opts.tuning };
  let policy = { ...opts.policy };

  let gl: WebGL2RenderingContext | null = null;
  let program: WebGLProgram | null = null;
  let vao: WebGLVertexArrayObject | null = null;
  let fieldTex: WebGLTexture | null = null;
  let engravedTex: WebGLTexture | null = null;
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
  let contextLostCount = 0;
  let isDisposed = false;
  let frameSampleSum = 0;
  let frameSampleCount = 0;
  let avgFrameMs = 0;
  let backend: EnvironmentTelemetry["backend"] = "webgl2";

  const emitTelemetry = (
    loopState: EnvironmentTelemetry["activeLoopState"]
  ) => {
    opts.onTelemetry?.({
      backend,
      activeLoopState: loopState,
      treatment,
      chapterValue: Number(currentChapter.toFixed(2)),
      maxEnergy: Number(maxEnergy.toFixed(4)),
      dpr,
      avgFrameMs: Number(avgFrameMs.toFixed(2)),
      contextLostCount,
    });
  };

  const cleanupGlResources = () => {
    if (!gl) return;
    if (fieldTex) gl.deleteTexture(fieldTex);
    if (engravedTex) gl.deleteTexture(engravedTex);
    if (vao) gl.deleteVertexArray(vao);
    if (program) gl.deleteProgram(program);
    fieldTex = null;
    engravedTex = null;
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
    if (!context) {
      backend = "css-fallback";
      return false;
    }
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
      backend = "css-fallback";
      return false;
    }

    const prog = gl.createProgram();
    if (!prog) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      backend = "css-fallback";
      return false;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      backend = "css-fallback";
      return false;
    }
    program = prog;

    uniforms = {
      uField: gl.getUniformLocation(prog, "uField"),
      uEngravedTex: gl.getUniformLocation(prog, "uEngravedTex"),
      uResolution: gl.getUniformLocation(prog, "uResolution"),
      uTexelSize: gl.getUniformLocation(prog, "uTexelSize"),
      uMode: gl.getUniformLocation(prog, "uMode"),
      uChapter: gl.getUniformLocation(prog, "uChapter"),
      uVisibility: gl.getUniformLocation(prog, "uVisibility"),
      uBrass: gl.getUniformLocation(prog, "uBrass"),
      uScrollY: gl.getUniformLocation(prog, "uScrollY"),
    };

    vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    // Simulation field texture (RGBA8 with LINEAR filtering)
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

    // Engraved stack heightmap texture
    engravedTex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, engravedTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    const atlas = createEngravedAtlasCanvas();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);

    backend = "webgl2";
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
    if (!gl || !program || !vao || !fieldTex || !engravedTex) return;
    if (treatment === "off") return;

    const preset = MATERIAL_PRESETS[treatment];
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

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, engravedTex);

    gl.uniform1i(uniforms.uField, 0);
    gl.uniform1i(uniforms.uEngravedTex, 1);
    gl.uniform2f(uniforms.uResolution, canvas.width, canvas.height);
    gl.uniform2f(uniforms.uTexelSize, 1 / grid.cols, 1 / grid.rows);
    gl.uniform1i(uniforms.uMode, preset.shaderModeIndex);
    gl.uniform1f(uniforms.uChapter, currentChapter);
    gl.uniform1f(uniforms.uVisibility, tuning.visibility);
    gl.uniform1f(uniforms.uBrass, tuning.brassHighlight);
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
    if (isDisposed || treatment === "off" || !gl || gl.isContextLost()) {
      rafId = null;
      emitTelemetry(treatment === "off" ? "disabled" : "idle-suspended");
      return;
    }
    if (document.visibilityState !== "visible") {
      rafId = null;
      emitTelemetry("idle-suspended");
      return;
    }

    const dt = lastTime > 0 ? (now - lastTime) / 1000 : 0.016;
    if (lastTime > 0) {
      frameSampleSum += now - lastTime;
      frameSampleCount += 1;
      if (frameSampleCount >= 20) {
        avgFrameMs = frameSampleSum / frameSampleCount;
        frameSampleSum = 0;
        frameSampleCount = 0;
      }
    }
    lastTime = now;

    const targetChapter = opts.getChapterTarget();
    const chapterDelta = targetChapter - currentChapter;
    currentChapter += chapterDelta * Math.min(1, dt * 8.5);
    lastScrollY = window.scrollY;

    maxEnergy = policy.staticOnly
      ? 0
      : stepDeformationGrid(grid, dt, tuning.recovery);

    drawFrame();

    const settled =
      policy.staticOnly ||
      (maxEnergy < policy.idleEnergyThreshold &&
        Math.abs(chapterDelta) < 0.002);

    if (settled) {
      rafId = null;
      emitTelemetry("idle-suspended");
      return;
    }

    emitTelemetry("active");
    rafId = window.requestAnimationFrame(tick);
  };

  const wake = () => {
    if (isDisposed || treatment === "off" || backend !== "webgl2") return;
    if (policy.staticOnly) {
      currentChapter = opts.getChapterTarget();
      lastScrollY = window.scrollY;
      drawFrame();
      emitTelemetry("idle-suspended");
      return;
    }
    if (rafId === null && document.visibilityState === "visible") {
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const onContextLost = (e: Event) => {
    e.preventDefault();
    contextLostCount += 1;
    stopLoop();
    emitTelemetry("idle-suspended");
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
      emitTelemetry("idle-suspended");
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
    emitTelemetry("idle-suspended");
  } else {
    emitTelemetry("disabled");
  }

  return {
    updateConfig(next) {
      const gridChanged =
        next.policy.gridCols !== policy.gridCols ||
        next.policy.gridRows !== policy.gridRows;
      const dprChanged = next.policy.dprCap !== policy.dprCap;

      treatment = next.treatment;
      tuning = { ...next.tuning };
      policy = { ...next.policy };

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

      if (treatment === "off") {
        stopLoop();
        emitTelemetry("disabled");
      } else {
        drawFrame();
        wake();
      }
    },
    injectImpulse(nx, ny, dx, dy) {
      if (policy.staticOnly || treatment === "off") return;
      applyPointerImpulse(grid, {
        nx,
        ny,
        dx,
        dy,
        aspect: canvas.width / Math.max(canvas.height, 1),
        radius: tuning.radius,
        intensity: tuning.intensity,
      });
      wake();
    },
    wake,
    getTelemetry() {
      return {
        backend,
        activeLoopState:
          treatment === "off"
            ? "disabled"
            : rafId !== null
              ? "active"
              : "idle-suspended",
        treatment,
        chapterValue: Number(currentChapter.toFixed(2)),
        maxEnergy: Number(maxEnergy.toFixed(4)),
        dpr,
        avgFrameMs: Number(avgFrameMs.toFixed(2)),
        contextLostCount,
      };
    },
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
