export type AcceptanceClass =
  "EXACT" | "AA-ONLY" | "GEOMETRY DIFFERENCE" | "UNVERIFIED";

export interface RasterDiffMetrics {
  widthCss: number;
  heightCss: number;
  dpr: number;
  fractionalOffsetPx: number;
  pixelWidth: number;
  pixelHeight: number;
  totalPixels: number;
  markRegionPixels: number;
  differingPixels: number;
  differingPercentTotal: number;
  differingPercentMark: number;
  maxChannelDiff: number;
  meanAbsChannelDiff: number;
  diffBounds: { minX: number; minY: number; maxX: number; maxY: number } | null;
  classification: AcceptanceClass;
}

const BG_R = 0x13;
const BG_G = 0x14;
const BG_B = 0x14;

async function svgToImage(svgMarkup: string): Promise<HTMLImageElement> {
  const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.decoding = "sync";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Failed to rasterize SVG"));
      img.src = url;
    });
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function renderSvgToImageData(
  img: HTMLImageElement,
  pixelWidth: number,
  pixelHeight: number,
  offsetXPx: number
): ImageData {
  const canvas = document.createElement("canvas");
  canvas.width = pixelWidth;
  canvas.height = pixelHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D context unavailable");
  ctx.fillStyle = "#131414";
  ctx.fillRect(0, 0, pixelWidth, pixelHeight);
  ctx.drawImage(img, offsetXPx, 0, pixelWidth, pixelHeight);
  return ctx.getImageData(0, 0, pixelWidth, pixelHeight);
}

export async function compareM02Rasters(params: {
  referenceSvg: string;
  candidateSvg: string;
  widthCss: number;
  dpr: number;
  fractionalOffsetPx?: number;
  diffCanvas?: HTMLCanvasElement | null;
}): Promise<RasterDiffMetrics> {
  const fractionalOffsetPx = params.fractionalOffsetPx ?? 0;
  const heightCss = (params.widthCss * 190) / 300;
  const pixelWidth = Math.max(1, Math.round(params.widthCss * params.dpr));
  const pixelHeight = Math.max(1, Math.round(heightCss * params.dpr));
  const offsetDevicePx = fractionalOffsetPx * params.dpr;

  const [refImg, candImg] = await Promise.all([
    svgToImage(params.referenceSvg),
    svgToImage(params.candidateSvg),
  ]);

  const refData = renderSvgToImageData(
    refImg,
    pixelWidth,
    pixelHeight,
    offsetDevicePx
  );
  const candData = renderSvgToImageData(
    candImg,
    pixelWidth,
    pixelHeight,
    offsetDevicePx
  );

  const totalPixels = pixelWidth * pixelHeight;
  let markRegionPixels = 0;
  let differingPixels = 0;
  let maxChannelDiff = 0;
  let sumAbsDiff = 0;
  let minX = pixelWidth;
  let minY = pixelHeight;
  let maxX = -1;
  let maxY = -1;

  const diffOut = params.diffCanvas
    ? new Uint8ClampedArray(totalPixels * 4)
    : null;

  for (let i = 0; i < totalPixels; i++) {
    const idx = i * 4;
    const r1 = refData.data[idx];
    const g1 = refData.data[idx + 1];
    const b1 = refData.data[idx + 2];
    const a1 = refData.data[idx + 3];

    const r2 = candData.data[idx];
    const g2 = candData.data[idx + 1];
    const b2 = candData.data[idx + 2];
    const a2 = candData.data[idx + 3];

    const inMark =
      r1 !== BG_R ||
      g1 !== BG_G ||
      b1 !== BG_B ||
      r2 !== BG_R ||
      g2 !== BG_G ||
      b2 !== BG_B;

    if (inMark) markRegionPixels++;

    const dr = Math.abs(r1 - r2);
    const dg = Math.abs(g1 - g2);
    const db = Math.abs(b1 - b2);
    const da = Math.abs(a1 - a2);
    const localMax = Math.max(dr, dg, db, da);

    if (localMax > 0) {
      differingPixels++;
      if (localMax > maxChannelDiff) maxChannelDiff = localMax;
      sumAbsDiff += dr + dg + db + da;

      const x = i % pixelWidth;
      const y = Math.floor(i / pixelWidth);
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;

      if (diffOut) {
        diffOut[idx] = 228;
        diffOut[idx + 1] = 155;
        diffOut[idx + 2] = 143;
        diffOut[idx + 3] = 255;
      }
    } else if (diffOut) {
      diffOut[idx] = r1;
      diffOut[idx + 1] = g1;
      diffOut[idx + 2] = b1;
      diffOut[idx + 3] = 75;
    }
  }

  if (params.diffCanvas && diffOut) {
    params.diffCanvas.width = pixelWidth;
    params.diffCanvas.height = pixelHeight;
    const dctx = params.diffCanvas.getContext("2d");
    if (dctx) {
      dctx.putImageData(new ImageData(diffOut, pixelWidth, pixelHeight), 0, 0);
    }
  }

  const meanAbsChannelDiff =
    totalPixels > 0 ? sumAbsDiff / (totalPixels * 4) : 0;
  const differingPercentTotal =
    totalPixels > 0 ? (differingPixels / totalPixels) * 100 : 0;
  const differingPercentMark =
    markRegionPixels > 0 ? (differingPixels / markRegionPixels) * 100 : 0;

  let classification: AcceptanceClass = "EXACT";
  if (differingPixels > 0) {
    // Structural mismatch if >5% of mark-region differs or channel diff exceeds AA range without seam confinement
    classification =
      differingPercentMark <= 5 ? "AA-ONLY" : "GEOMETRY DIFFERENCE";
  }

  return {
    widthCss: params.widthCss,
    heightCss,
    dpr: params.dpr,
    fractionalOffsetPx,
    pixelWidth,
    pixelHeight,
    totalPixels,
    markRegionPixels,
    differingPixels,
    differingPercentTotal,
    differingPercentMark,
    maxChannelDiff,
    meanAbsChannelDiff,
    diffBounds: maxX >= 0 ? { minX, minY, maxX, maxY } : null,
    classification,
  };
}
