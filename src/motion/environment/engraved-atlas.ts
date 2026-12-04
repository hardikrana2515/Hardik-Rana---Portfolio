/**
 * Procedural monochrome engraved heightmap atlas (512x512) for BG-C.
 * Renders original geometric silhouettes representing the approved stack
 * (React, Next.js, TypeScript, Node.js, Python, FastAPI, MongoDB, PostgreSQL, Redis)
 * with zero external icon downloads or licensing dependencies.
 */
export function createEngravedAtlasCanvas(): HTMLCanvasElement {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, size, size);

  const cell = size / 3; // 3x3 engraved tiles
  ctx.strokeStyle = "#ffffff";
  ctx.fillStyle = "#ffffff";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const drawTile = (
    gx: number,
    gy: number,
    fn: (cx: number, cy: number, r: number) => void
  ) => {
    const cx = gx * cell + cell * 0.5;
    const cy = gy * cell + cell * 0.5;
    ctx.save();
    ctx.translate(cx, cy);
    fn(0, 0, cell * 0.24);
    ctx.restore();
  };

  // 0,0: React-inspired orbital
  drawTile(0, 0, (_x, _y, r) => {
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    for (let a = 0; a < 3; a++) {
      ctx.save();
      ctx.rotate((a * Math.PI) / 3);
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.15, r * 0.44, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  });

  // 1,0: Next.js-inspired geometric N-slash circle
  drawTile(1, 0, (_x, _y, r) => {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r * 0.38, r * 0.42);
    ctx.lineTo(-r * 0.38, -r * 0.42);
    ctx.lineTo(r * 0.48, r * 0.55);
    ctx.moveTo(r * 0.36, -r * 0.42);
    ctx.lineTo(r * 0.36, r * 0.05);
    ctx.stroke();
  });

  // 2,0: TypeScript-inspired chamfered frame + TS
  drawTile(2, 0, (_x, _y, r) => {
    ctx.strokeRect(-r * 0.9, -r * 0.9, r * 1.8, r * 1.8);
    ctx.font = "700 26px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("TS", 0, 2);
  });

  // 0,1: Node.js-inspired architectural hexagon
  drawTile(0, 1, (_x, _y, r) => {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3 - Math.PI / 6;
      const px = Math.cos(ang) * r;
      const py = Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 1,1: Python-inspired interlocking twin blocks
  drawTile(1, 1, (_x, _y, r) => {
    ctx.strokeRect(-r * 0.72, -r * 0.72, r * 0.9, r * 0.9);
    ctx.strokeRect(-r * 0.18, -r * 0.18, r * 0.9, r * 0.9);
  });

  // 2,1: FastAPI-inspired precision bolt inside circle
  drawTile(2, 1, (_x, _y, r) => {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(r * 0.12, -r * 0.55);
    ctx.lineTo(-r * 0.28, r * 0.05);
    ctx.lineTo(r * 0.08, r * 0.05);
    ctx.lineTo(-r * 0.12, r * 0.55);
    ctx.lineTo(r * 0.28, -r * 0.05);
    ctx.lineTo(-r * 0.08, -r * 0.05);
    ctx.closePath();
    ctx.stroke();
  });

  // 0,2: MongoDB-inspired leaf spine
  drawTile(0, 2, (_x, _y, r) => {
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.72, 0, 0, r * 0.85);
    ctx.quadraticCurveTo(-r * 0.72, 0, 0, -r);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.6);
    ctx.lineTo(0, r * 1.05);
    ctx.stroke();
  });

  // 1,2: PostgreSQL-inspired structural shield
  drawTile(1, 2, (_x, _y, r) => {
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.9);
    ctx.lineTo(r * 0.8, -r * 0.52);
    ctx.lineTo(r * 0.65, r * 0.35);
    ctx.lineTo(0, r * 0.95);
    ctx.lineTo(-r * 0.65, r * 0.35);
    ctx.lineTo(-r * 0.8, -r * 0.52);
    ctx.closePath();
    ctx.stroke();
  });

  // 2,2: Redis-inspired stacked diamond planes
  drawTile(2, 2, (_x, _y, r) => {
    for (const dy of [-r * 0.42, 0, r * 0.42]) {
      ctx.beginPath();
      ctx.moveTo(0, dy - r * 0.26);
      ctx.lineTo(r * 0.78, dy);
      ctx.lineTo(0, dy + r * 0.26);
      ctx.lineTo(-r * 0.78, dy);
      ctx.closePath();
      ctx.stroke();
    }
  });

  return canvas;
}
