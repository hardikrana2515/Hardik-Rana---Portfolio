/**
 * Pure 2D elastic spring-damped displacement & velocity field simulation.
 * Zero per-frame heap allocations; encodes directly into an RGBA8 texture buffer
 * (R = vx, G = vy, B = height, A = 255) for universal WebGL2 LINEAR sampling.
 */
export interface DeformationGrid {
  readonly cols: number;
  readonly rows: number;
  readonly field: Float32Array; // [vx, vy, height] per cell
  readonly scratchHeight: Float32Array;
  readonly rgbaBuffer: Uint8Array;
}

export function createDeformationGrid(
  cols: number,
  rows: number
): DeformationGrid {
  const count = cols * rows;
  const rgbaBuffer = new Uint8Array(count * 4);
  for (let i = 0; i < count; i++) {
    const o = i * 4;
    rgbaBuffer[o] = 128;
    rgbaBuffer[o + 1] = 128;
    rgbaBuffer[o + 2] = 128;
    rgbaBuffer[o + 3] = 255;
  }
  return {
    cols,
    rows,
    field: new Float32Array(count * 3),
    scratchHeight: new Float32Array(count),
    rgbaBuffer,
  };
}

function clampSigned(v: number): number {
  return v < -1 ? -1 : v > 1 ? 1 : v;
}

/**
 * Stamp combined radial bulge + directional momentum into the grid.
 * Coordinates nx, ny are normalized [0, 1]; dx, dy are normalized deltas.
 */
export function applyPointerImpulse(
  grid: DeformationGrid,
  params: {
    nx: number;
    ny: number;
    dx: number;
    dy: number;
    aspect: number;
    radius: number;
    intensity: number;
  }
): void {
  const { cols, rows, field } = grid;
  const radius = Math.max(0.05, Math.min(0.45, params.radius));
  const intensity = Math.max(0, Math.min(2, params.intensity));
  if (intensity === 0) return;

  // Clamp extreme pointer velocity jumps
  const cdx = Math.max(-0.08, Math.min(0.08, params.dx));
  const cdy = Math.max(-0.08, Math.min(0.08, params.dy));
  const speed = Math.hypot(cdx, cdy);
  const dirX = speed > 0.0005 ? cdx / speed : 0;
  const dirY = speed > 0.0005 ? cdy / speed : 0;
  const stretch = 1 + Math.min(0.45, speed * 9);

  const aspect = Math.max(0.5, params.aspect);
  const maxReach = radius * stretch;
  const invRadius = 1 / radius;

  for (let r = 0; r < rows; r++) {
    const cy = (r + 0.5) / rows;
    const dyCell = cy - params.ny;
    if (Math.abs(dyCell) > maxReach) continue;

    for (let c = 0; c < cols; c++) {
      const cx = (c + 0.5) / cols;
      const dxCell = (cx - params.nx) * aspect;
      if (Math.abs(dxCell) > maxReach) continue;

      // Controlled directional elongation along pointer velocity vector
      const proj = dxCell * dirX + dyCell * dirY;
      const perpX = dxCell - proj * dirX;
      const perpY = dyCell - proj * dirY;
      const dist = Math.hypot(perpX, perpY, proj / stretch);
      if (dist >= radius) continue;

      const rNorm = dist * invRadius;
      // Compact rounded Gaussian convex profile (zero central hole, zero harsh ring)
      const gaussian = Math.exp(-3.6 * rNorm * rNorm) * (1 - rNorm);

      const idx = (r * cols + c) * 3;
      const bulge = (0.22 + speed * 6.2) * gaussian * intensity;
      field[idx] = clampSigned(field[idx] + cdx * 13 * gaussian * intensity);
      field[idx + 1] = clampSigned(
        field[idx + 1] + cdy * 13 * gaussian * intensity
      );
      // Keep membrane bulge strictly positive [0, 1] for convex metallic form
      field[idx + 2] = Math.max(0, Math.min(1, field[idx + 2] + bulge));
    }
  }
}

/**
 * Advance simulation by dt seconds using time-step-independent exponential
 * damping and 4-neighbor elastic propagation. Returns peak field energy [0, 1].
 */
export function stepDeformationGrid(
  grid: DeformationGrid,
  dtRaw: number,
  recoveryRate = 0.9
): number {
  const dt = Math.max(0.001, Math.min(0.05, dtRaw));
  const { cols, rows, field, scratchHeight, rgbaBuffer } = grid;

  const damping = 2.6 + Math.max(0.2, recoveryRate) * 3.4;
  const decay = Math.exp(-damping * dt);
  const velDecay = Math.exp(-(damping * 1.15) * dt);
  const diffusion = Math.min(0.22, 3.2 * dt);

  // Copy heights for neighbor propagation
  for (let i = 0; i < cols * rows; i++) {
    scratchHeight[i] = field[i * 3 + 2];
  }

  let maxEnergy = 0;

  for (let r = 0; r < rows; r++) {
    const rUp = r > 0 ? r - 1 : r;
    const rDown = r < rows - 1 ? r + 1 : r;
    for (let c = 0; c < cols; c++) {
      const cLeft = c > 0 ? c - 1 : c;
      const cRight = c < cols - 1 ? c + 1 : c;
      const cell = r * cols + c;
      const idx = cell * 3;

      const hCenter = scratchHeight[cell];
      const avgNeighbor =
        (scratchHeight[rUp * cols + c] +
          scratchHeight[rDown * cols + c] +
          scratchHeight[r * cols + cLeft] +
          scratchHeight[r * cols + cRight]) *
        0.25;

      const propagated = hCenter + (avgNeighbor - hCenter) * diffusion;
      const vx = clampSigned(field[idx] * velDecay);
      const vy = clampSigned(field[idx + 1] * velDecay);
      const h = clampSigned(propagated * decay);

      field[idx] = Math.abs(vx) < 0.0005 ? 0 : vx;
      field[idx + 1] = Math.abs(vy) < 0.0005 ? 0 : vy;
      field[idx + 2] = Math.abs(h) < 0.0005 ? 0 : h;

      const energy = Math.max(
        Math.abs(field[idx]),
        Math.abs(field[idx + 1]),
        Math.abs(field[idx + 2])
      );
      if (energy > maxEnergy) maxEnergy = energy;

      const outIdx = cell * 4;
      rgbaBuffer[outIdx] = Math.round(128 + field[idx] * 127);
      rgbaBuffer[outIdx + 1] = Math.round(128 + field[idx + 1] * 127);
      rgbaBuffer[outIdx + 2] = Math.round(128 + field[idx + 2] * 127);
      rgbaBuffer[outIdx + 3] = 255;
    }
  }

  return maxEnergy;
}
