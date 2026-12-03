"use client";

import { useEffect, useRef, useState } from "react";
import { buildM02ComparisonSvg } from "@/lib/m02-decomposition";
import { compareM02Rasters, type RasterDiffMetrics } from "@/lib/raster-diff";

interface MatrixRow {
  candidate: "DEC-01" | "DEC-02";
  metrics: RasterDiffMetrics;
}

const TEST_WIDTHS = [48, 96, 160, 240, 360, 600] as const;
const TEST_DPRS = [1, 2, 3] as const;

export function M02RasterDiffInspector() {
  const [rows, setRows] = useState<MatrixRow[]>([]);
  const [fractionalRows, setFractionalRows] = useState<MatrixRow[]>([]);
  const dec01CanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dec02CanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      const refSvg = buildM02ComparisonSvg("ORIGINAL");
      const dec01Svg = buildM02ComparisonSvg("DEC-01");
      const dec02Svg = buildM02ComparisonSvg("DEC-02");

      const matrix: MatrixRow[] = [];
      for (const widthCss of TEST_WIDTHS) {
        for (const dpr of TEST_DPRS) {
          const m1 = await compareM02Rasters({
            referenceSvg: refSvg,
            candidateSvg: dec01Svg,
            widthCss,
            dpr,
            diffCanvas:
              widthCss === 160 && dpr === 1 ? dec01CanvasRef.current : null,
          });
          matrix.push({ candidate: "DEC-01", metrics: m1 });

          const m2 = await compareM02Rasters({
            referenceSvg: refSvg,
            candidateSvg: dec02Svg,
            widthCss,
            dpr,
            diffCanvas:
              widthCss === 160 && dpr === 1 ? dec02CanvasRef.current : null,
          });
          matrix.push({ candidate: "DEC-02", metrics: m2 });
        }
      }

      const frac: MatrixRow[] = [];
      for (const widthCss of [48, 160, 360]) {
        const m1 = await compareM02Rasters({
          referenceSvg: refSvg,
          candidateSvg: dec01Svg,
          widthCss,
          dpr: 1,
          fractionalOffsetPx: 0.5,
        });
        frac.push({ candidate: "DEC-01", metrics: m1 });

        const m2 = await compareM02Rasters({
          referenceSvg: refSvg,
          candidateSvg: dec02Svg,
          widthCss,
          dpr: 1,
          fractionalOffsetPx: 0.5,
        });
        frac.push({ candidate: "DEC-02", metrics: m2 });
      }

      if (!cancelled) {
        setRows(matrix);
        setFractionalRows(frac);
      }
    }

    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div data-testid="raster-diff-inspector">
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(16rem, 1fr))",
          gap: "1rem",
          marginBottom: "1.25rem",
        }}
      >
        <div
          style={{
            backgroundColor: "#131414",
            border: "1px solid #454840",
            padding: "1rem",
          }}
        >
          <p
            style={{
              margin: "0 0 0.5rem",
              fontFamily: "var(--font-mono)",
              fontSize: "0.8125rem",
              color: "#C7A66B",
            }}
          >
            DEC-01 Diff Map (160px, DPR 1)
          </p>
          <canvas
            ref={dec01CanvasRef}
            style={{
              width: "100%",
              height: "auto",
              imageRendering: "pixelated",
              display: "block",
            }}
          />
        </div>
        <div
          style={{
            backgroundColor: "#131414",
            border: "1px solid #454840",
            padding: "1rem",
          }}
        >
          <p
            style={{
              margin: "0 0 0.5rem",
              fontFamily: "var(--font-mono)",
              fontSize: "0.8125rem",
              color: "#C7A66B",
            }}
          >
            DEC-02 Diff Map (160px, DPR 1)
          </p>
          <canvas
            ref={dec02CanvasRef}
            style={{
              width: "100%",
              height: "auto",
              imageRendering: "pixelated",
              display: "block",
            }}
          />
        </div>
      </div>

      {rows.length > 0 ? (
        <div style={{ overflowX: "auto", border: "1px solid #454840" }}>
          <table
            data-testid="raster-diff-table"
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontFamily: "var(--font-mono)",
              fontSize: "0.75rem",
              backgroundColor: "#131414",
            }}
          >
            <thead>
              <tr style={{ backgroundColor: "#272824", color: "#C7A66B" }}>
                <th style={{ padding: "0.5rem", textAlign: "left" }}>Cand.</th>
                <th style={{ padding: "0.5rem", textAlign: "left" }}>Width</th>
                <th style={{ padding: "0.5rem", textAlign: "left" }}>DPR</th>
                <th style={{ padding: "0.5rem", textAlign: "left" }}>
                  Mark Px
                </th>
                <th style={{ padding: "0.5rem", textAlign: "left" }}>
                  Diff Px
                </th>
                <th style={{ padding: "0.5rem", textAlign: "left" }}>
                  Diff % (Mark)
                </th>
                <th style={{ padding: "0.5rem", textAlign: "left" }}>
                  Max Ch.
                </th>
                <th style={{ padding: "0.5rem", textAlign: "left" }}>Class</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr
                  key={`${r.candidate}-${r.metrics.widthCss}-${r.metrics.dpr}`}
                  style={{ borderTop: "1px solid #343630", color: "#C1BDB3" }}
                >
                  <td style={{ padding: "0.4rem 0.5rem" }}>{r.candidate}</td>
                  <td style={{ padding: "0.4rem 0.5rem" }}>
                    {r.metrics.widthCss}px
                  </td>
                  <td style={{ padding: "0.4rem 0.5rem" }}>{r.metrics.dpr}x</td>
                  <td style={{ padding: "0.4rem 0.5rem" }}>
                    {r.metrics.markRegionPixels}
                  </td>
                  <td style={{ padding: "0.4rem 0.5rem" }}>
                    {r.metrics.differingPixels}
                  </td>
                  <td style={{ padding: "0.4rem 0.5rem" }}>
                    {r.metrics.differingPercentMark.toFixed(2)}%
                  </td>
                  <td style={{ padding: "0.4rem 0.5rem" }}>
                    {r.metrics.maxChannelDiff}
                  </td>
                  <td style={{ padding: "0.4rem 0.5rem" }}>
                    {r.metrics.classification}
                  </td>
                </tr>
              ))}
              {fractionalRows.map((r) => (
                <tr
                  key={`frac-${r.candidate}-${r.metrics.widthCss}`}
                  style={{ borderTop: "1px solid #343630", color: "#DFC080" }}
                >
                  <td style={{ padding: "0.4rem 0.5rem" }}>
                    {r.candidate} (+0.5px)
                  </td>
                  <td style={{ padding: "0.4rem 0.5rem" }}>
                    {r.metrics.widthCss}px
                  </td>
                  <td style={{ padding: "0.4rem 0.5rem" }}>1x</td>
                  <td style={{ padding: "0.4rem 0.5rem" }}>
                    {r.metrics.markRegionPixels}
                  </td>
                  <td style={{ padding: "0.4rem 0.5rem" }}>
                    {r.metrics.differingPixels}
                  </td>
                  <td style={{ padding: "0.4rem 0.5rem" }}>
                    {r.metrics.differingPercentMark.toFixed(2)}%
                  </td>
                  <td style={{ padding: "0.4rem 0.5rem" }}>
                    {r.metrics.maxChannelDiff}
                  </td>
                  <td style={{ padding: "0.4rem 0.5rem" }}>
                    {r.metrics.classification}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.8125rem",
            color: "#AAA79E",
          }}
        >
          Running browser-native SVG-to-Canvas raster comparison…
        </p>
      )}
    </div>
  );
}
