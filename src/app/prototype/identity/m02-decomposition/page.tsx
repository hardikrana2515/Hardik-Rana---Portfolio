import type { Metadata } from "next";
import { M02_SOURCE } from "@/lib/m02-geometry";
import { H01_SPEC, M02_RECONSTRUCTION, R01_SPEC } from "@/lib/hr-glyphs";
import {
  DEC02_REGIONS,
  DEC04_COUNTER_MODES,
  TRANSFORMATION_ANCHORS,
} from "@/lib/m02-decomposition";
import { M02RasterDiffInspector } from "@/components/prototype/M02RasterDiffInspector";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "PRT-01E.1 / M02 Decomposition & First-Frame Equivalence",
  description:
    "Development-only static decomposition and browser-native pixel-equivalence laboratory.",
  robots: {
    index: false,
    follow: false,
  },
};

function OriginalM02Svg({ label }: { label: string }) {
  return (
    <svg
      viewBox={M02_SOURCE.viewBox}
      className={styles.markSvg}
      role="img"
      aria-label={label}
    >
      <path d={M02_SOURCE.outerPath} fill={M02_SOURCE.fills.ivory} />
      <path d={M02_SOURCE.counterPath} fill={M02_SOURCE.fills.canvas} />
      <rect
        x={M02_SOURCE.crossbar.x}
        y={M02_SOURCE.crossbar.y}
        width={M02_SOURCE.crossbar.width}
        height={M02_SOURCE.crossbar.height}
        fill={M02_SOURCE.fills.brass}
      />
    </svg>
  );
}

function Dec01Svg({ label }: { label: string }) {
  return (
    <svg
      viewBox={M02_SOURCE.viewBox}
      className={styles.markSvg}
      role="img"
      aria-label={label}
    >
      <g transform={M02_RECONSTRUCTION.hTransform}>
        <path d={H01_SPEC.ivoryPath} fill={M02_SOURCE.fills.ivory} />
      </g>
      <g transform={M02_RECONSTRUCTION.rTransform}>
        <path d={R01_SPEC.outerPath} fill={M02_SOURCE.fills.ivory} />
        <path d={R01_SPEC.counterPathCW} fill={M02_SOURCE.fills.canvas} />
      </g>
      <g transform={M02_RECONSTRUCTION.hTransform}>
        <rect
          x={H01_SPEC.crossbar.x}
          y={H01_SPEC.crossbar.y}
          width={H01_SPEC.crossbar.width}
          height={H01_SPEC.crossbar.height}
          fill={M02_SOURCE.fills.brass}
        />
      </g>
    </svg>
  );
}

function Dec02Svg({ label }: { label: string }) {
  return (
    <svg
      viewBox={M02_SOURCE.viewBox}
      className={styles.markSvg}
      role="img"
      aria-label={label}
    >
      <rect
        x={DEC02_REGIONS.hLeftStem.x}
        y={DEC02_REGIONS.hLeftStem.y}
        width={DEC02_REGIONS.hLeftStem.width}
        height={DEC02_REGIONS.hLeftStem.height}
        fill={M02_SOURCE.fills.ivory}
      />
      <rect
        x={DEC02_REGIONS.sharedSpine.x}
        y={DEC02_REGIONS.sharedSpine.y}
        width={DEC02_REGIONS.sharedSpine.width}
        height={DEC02_REGIONS.sharedSpine.height}
        fill={M02_SOURCE.fills.ivory}
      />
      <path d={DEC02_REGIONS.rBodyNoSpine} fill={M02_SOURCE.fills.ivory} />
      <path d={DEC02_REGIONS.rCounterCW} fill={M02_SOURCE.fills.canvas} />
      <rect
        x={DEC02_REGIONS.brassCrossbar.x}
        y={DEC02_REGIONS.brassCrossbar.y}
        width={DEC02_REGIONS.brassCrossbar.width}
        height={DEC02_REGIONS.brassCrossbar.height}
        fill={M02_SOURCE.fills.brass}
      />
    </svg>
  );
}

export default function M02DecompositionPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.kicker}>
          PRT-01E.1 / M02 Decomposition &amp; First-Frame Equivalence (noindex)
        </p>
        <h1 className={styles.title}>
          Exact M02 Decomposition &amp; Pixel Equivalence
        </h1>
        <p className={styles.subtitle}>
          Static evaluation of <code>DEC-01</code> (overlapping{" "}
          <code>H01+R01</code>), <code>DEC-02</code> (single-paint shared
          spine), <code>DEC-03</code> (rest-state handoff), and{" "}
          <code>DEC-04</code> (counter transparency).
        </p>
      </header>

      <nav className={styles.toc} aria-label="Decomposition laboratory views">
        <a href="#view-a">A. Original</a>
        <a href="#view-b">B. Candidates</a>
        <a href="#view-c">C. Spine Ownership</a>
        <a href="#view-d">D. First-Frame</a>
        <a href="#view-e">E. Diff Analysis</a>
        <a href="#view-f">F. Counter</a>
        <a href="#view-g">G. Scale &amp; DPR</a>
        <a href="#view-h">H. Anchors</a>
        <a href="#view-i">I. Recommended</a>
      </nav>

      {/* A — Authoritative Original */}
      <section id="view-a" className={styles.section} data-testid="view-a">
        <h2 className={styles.sectionTitle}>A — Authoritative Original</h2>
        <div className={styles.canvasBox}>
          <OriginalM02Svg label="Authoritative original M02" />
        </div>
      </section>

      {/* B — Decomposition Candidates */}
      <section id="view-b" className={styles.section} data-testid="view-b">
        <h2 className={styles.sectionTitle}>B — Decomposition Candidates</h2>
        <div className={styles.threeCol}>
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>DEC-01 (H01 + R01 Overlap)</h3>
            <div className={styles.canvasBox}>
              <Dec01Svg label="DEC-01 overlapping H01 and R01" />
            </div>
          </div>
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>DEC-02 (Single-Paint Spine)</h3>
            <div className={styles.canvasBox}>
              <Dec02Svg label="DEC-02 single-paint shared spine" />
            </div>
          </div>
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>DEC-03 (State A Rest Handoff)</h3>
            <div className={styles.canvasBox}>
              <OriginalM02Svg label="DEC-03 State A exact original rest" />
            </div>
          </div>
        </div>
      </section>

      {/* C — Shared Spine Ownership */}
      <section id="view-c" className={styles.section} data-testid="view-c">
        <h2 className={styles.sectionTitle}>C — Shared Spine Ownership</h2>
        <div className={styles.canvasBox}>
          <svg
            viewBox={M02_SOURCE.viewBox}
            className={styles.markSvg}
            role="img"
            aria-label="DEC-02 region ownership overlay"
          >
            <rect
              x={DEC02_REGIONS.hLeftStem.x}
              y={DEC02_REGIONS.hLeftStem.y}
              width={DEC02_REGIONS.hLeftStem.width}
              height={DEC02_REGIONS.hLeftStem.height}
              fill="#9BB68B"
              fillOpacity="0.55"
            />
            <rect
              x={DEC02_REGIONS.sharedSpine.x}
              y={DEC02_REGIONS.sharedSpine.y}
              width={DEC02_REGIONS.sharedSpine.width}
              height={DEC02_REGIONS.sharedSpine.height}
              fill="#9DBAC7"
              fillOpacity="0.65"
            />
            <path
              d={DEC02_REGIONS.rBodyNoSpine}
              fill="#E6E0D4"
              fillOpacity="0.55"
            />
            <path d={DEC02_REGIONS.rCounterCW} fill={M02_SOURCE.fills.canvas} />
            <rect
              x={DEC02_REGIONS.brassCrossbar.x}
              y={DEC02_REGIONS.brassCrossbar.y}
              width={DEC02_REGIONS.brassCrossbar.width}
              height={DEC02_REGIONS.brassCrossbar.height}
              fill={M02_SOURCE.fills.brass}
            />
            <line
              x1="156"
              y1="26"
              x2="156"
              y2="164"
              stroke="#E49B8F"
              strokeWidth="0.9"
              strokeDasharray="3 2"
            />
            <text
              x="158"
              y="28"
              fill="#E49B8F"
              fontSize="6"
              fontFamily="monospace"
            >
              Seam x=156 (DEC-02)
            </text>
          </svg>
        </div>
      </section>

      {/* D — First-Frame Comparison */}
      <section id="view-d" className={styles.section} data-testid="view-d">
        <h2 className={styles.sectionTitle}>
          D — First-Frame Comparison (State A Original vs State B DEC-01)
        </h2>
        <div className={styles.twoCol}>
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>
              State A — Authoritative Original
            </h3>
            <div className={styles.canvasBox}>
              <OriginalM02Svg label="State A original" />
            </div>
          </div>
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>State B — Decomposed DEC-01</h3>
            <div className={styles.canvasBox}>
              <Dec01Svg label="State B DEC-01" />
            </div>
          </div>
        </div>
      </section>

      {/* E — Difference Analysis */}
      <section id="view-e" className={styles.section} data-testid="view-e">
        <h2 className={styles.sectionTitle}>
          E — Browser-Native Raster Difference Analysis
        </h2>
        <M02RasterDiffInspector />
      </section>

      {/* F — Counter Transparency (DEC-04) */}
      <section id="view-f" className={styles.section} data-testid="view-f">
        <h2 className={styles.sectionTitle}>
          F — Counter Transparency (DEC-04)
        </h2>
        <div className={styles.twoCol}>
          {[
            { name: "Carbon (#131414)", bg: "#131414" },
            { name: "Raised Surface (#343630)", bg: "#343630" },
            { name: "Diagnostic Slate (#202B30)", bg: "#202B30" },
            { name: "Contrasting Light (#D8D3C8)", bg: "#D8D3C8" },
          ].map((s) => (
            <div key={s.name} className={styles.card}>
              <h3 className={styles.cardTitle}>{s.name}</h3>
              <div
                className={styles.counterGrid}
                style={{ backgroundColor: s.bg }}
              >
                <div>
                  <span className={styles.subLabel}>Painted (#131414)</span>
                  <svg
                    viewBox={M02_SOURCE.viewBox}
                    className={styles.smallMark}
                  >
                    <path
                      d={DEC04_COUNTER_MODES.painted.outerPath}
                      fill={M02_SOURCE.fills.ivory}
                    />
                    <path
                      d={DEC04_COUNTER_MODES.painted.counterPath}
                      fill={M02_SOURCE.fills.canvas}
                    />
                    <rect
                      x={M02_SOURCE.crossbar.x}
                      y={M02_SOURCE.crossbar.y}
                      width={M02_SOURCE.crossbar.width}
                      height={M02_SOURCE.crossbar.height}
                      fill={M02_SOURCE.fills.brass}
                    />
                  </svg>
                </div>
                <div>
                  <span className={styles.subLabel}>Compound (evenodd)</span>
                  <svg
                    viewBox={M02_SOURCE.viewBox}
                    className={styles.smallMark}
                  >
                    <path
                      d={DEC04_COUNTER_MODES.compoundEvenOdd.compoundPath}
                      fill={M02_SOURCE.fills.ivory}
                      fillRule="evenodd"
                    />
                    <rect
                      x={M02_SOURCE.crossbar.x}
                      y={M02_SOURCE.crossbar.y}
                      width={M02_SOURCE.crossbar.width}
                      height={M02_SOURCE.crossbar.height}
                      fill={M02_SOURCE.fills.brass}
                    />
                  </svg>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* G — Scale & DPR Verification */}
      <section id="view-g" className={styles.section} data-testid="view-g">
        <h2 className={styles.sectionTitle}>
          G — Scale &amp; DPR Verification
        </h2>
        <div className={styles.scaleRow}>
          {[48, 96, 160, 240, 360].map((w) => (
            <div key={w} className={styles.card}>
              <p className={styles.cardTitle}>{w}px DEC-01</p>
              <div
                style={{
                  width: `${w}px`,
                  maxWidth: "100%",
                  backgroundColor: "#131414",
                }}
              >
                <Dec01Svg label={`DEC-01 at ${w}px`} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* H — Future Geometry Ownership */}
      <section id="view-h" className={styles.section} data-testid="view-h">
        <h2 className={styles.sectionTitle}>H — Future Geometry Ownership</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Instance</th>
                <th>Initial → Final</th>
                <th>Role</th>
                <th>Transform</th>
                <th>Shared Spine</th>
              </tr>
            </thead>
            <tbody>
              {TRANSFORMATION_ANCHORS.map((a) => (
                <tr key={a.instanceId}>
                  <td>
                    <code>{a.instanceId}</code>
                  </td>
                  <td>
                    {a.initialGlyphId} → {a.finalGlyphId}
                  </td>
                  <td>{a.anchorRole}</td>
                  <td>
                    <code>{a.localToM02Transform}</code>
                  </td>
                  <td>{a.sharedSpineOverlap}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* I — Recommended Rest-State Construction */}
      <section id="view-i" className={styles.section} data-testid="view-i">
        <h2 className={styles.sectionTitle}>
          I — Recommended Rest-State Construction (DEC-03 State A)
        </h2>
        <div className={styles.canvasBox}>
          <OriginalM02Svg label="Recommended DEC-03 State A rest M02" />
        </div>
      </section>
    </div>
  );
}
