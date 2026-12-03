import type { Metadata } from "next";
import {
  M02_CONTROL_POINTS,
  M02_KEY_VERTICES,
  M02_METRICS,
  M02_SOURCE,
} from "@/lib/m02-geometry";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "PRT-01A / M02 Geometry & Construction Laboratory",
  description:
    "Development-only static geometry analysis of the original M02 HR monogram.",
  robots: {
    index: false,
    follow: false,
  },
};

function OriginalM02Mark({ label }: { label: string }) {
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

const SCALE_SAMPLES = [24, 40, 64, 120, 240, 360] as const;

export default function M02AnalysisPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.kicker}>
          PRT-01A / Development-Only Identity Laboratory (noindex)
        </p>
        <h1 className={styles.title}>
          Original M02 Geometry &amp; Construction
        </h1>
        <p className={styles.subtitle}>
          Static, non-destructive structural inspection of{" "}
          <code>assets-staging/brand/m02-hr.svg</code> (viewBox{" "}
          <code>{M02_SOURCE.viewBox}</code>, bounds{" "}
          <code>
            {M02_METRICS.bounds.width}x{M02_METRICS.bounds.height}
          </code>
          ).
        </p>
      </header>

      <nav className={styles.toc} aria-label="Laboratory views">
        <a href="#view-a">A. Original M02</a>
        <a href="#view-b">B. Construction Grid</a>
        <a href="#view-c">C. Contour Analysis</a>
        <a href="#view-d">D. Shared Spine</a>
        <a href="#view-e">E. Scale &amp; Legibility</a>
      </nav>

      <section id="view-a" className={styles.section} data-testid="view-a">
        <h2 className={styles.sectionTitle}>A. Original M02</h2>
        <p className={styles.note}>
          Unmodified reproduction on Carbon (<code>#131414</code>) with original
          Ivory (<code>#E6E0D4</code>) and Brass (<code>#C7A66B</code>).
        </p>
        <div className={styles.canvasBox}>
          <OriginalM02Mark label="Original unmodified M02 HR monogram" />
        </div>
      </section>

      <section id="view-b" className={styles.section} data-testid="view-b">
        <h2 className={styles.sectionTitle}>B. Construction Grid</h2>
        <p className={styles.note}>
          Cap line <code>y=37</code>, baseline <code>y=153</code>, mathematical
          midpoint <code>y=95</code>, optical crossbar center <code>y=94</code>,
          left/shared stems <code>22</code> units, crossbar <code>39x22</code>.
        </p>
        <div className={styles.canvasBox}>
          <svg
            viewBox={M02_SOURCE.viewBox}
            className={styles.markSvg}
            role="img"
            aria-label="M02 construction grid overlay"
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
            {/* Bounds box */}
            <rect
              x={M02_METRICS.bounds.minX}
              y={M02_METRICS.bounds.minY}
              width={M02_METRICS.bounds.width}
              height={M02_METRICS.bounds.height}
              fill="none"
              stroke="#9DBAC7"
              strokeWidth="0.6"
              strokeDasharray="3 2"
            />
            {/* Cap line & baseline */}
            <line
              x1="20"
              y1="37"
              x2="280"
              y2="37"
              stroke="#9DBAC7"
              strokeWidth="0.7"
            />
            <line
              x1="20"
              y1="153"
              x2="280"
              y2="153"
              stroke="#9DBAC7"
              strokeWidth="0.7"
            />
            {/* Optical crossbar lines */}
            <line
              x1="40"
              y1="83"
              x2="156"
              y2="83"
              stroke="#DFC080"
              strokeWidth="0.5"
              strokeDasharray="2 2"
            />
            <line
              x1="40"
              y1="105"
              x2="156"
              y2="105"
              stroke="#DFC080"
              strokeWidth="0.5"
              strokeDasharray="2 2"
            />
            {/* Stem vertical guides */}
            <line
              x1="73"
              y1="20"
              x2="73"
              y2="170"
              stroke="#9BB68B"
              strokeWidth="0.5"
              strokeDasharray="2 2"
            />
            <line
              x1="95"
              y1="20"
              x2="95"
              y2="170"
              stroke="#9BB68B"
              strokeWidth="0.5"
              strokeDasharray="2 2"
            />
            <line
              x1="134"
              y1="20"
              x2="134"
              y2="170"
              stroke="#9BB68B"
              strokeWidth="0.5"
              strokeDasharray="2 2"
            />
            <line
              x1="156"
              y1="20"
              x2="156"
              y2="170"
              stroke="#9BB68B"
              strokeWidth="0.5"
              strokeDasharray="2 2"
            />
            <line
              x1="232"
              y1="20"
              x2="232"
              y2="170"
              stroke="#9DBAC7"
              strokeWidth="0.5"
              strokeDasharray="2 2"
            />
            <text
              x="22"
              y="34"
              fill="#9DBAC7"
              fontSize="6"
              fontFamily="monospace"
            >
              CAP y=37
            </text>
            <text
              x="22"
              y="162"
              fill="#9DBAC7"
              fontSize="6"
              fontFamily="monospace"
            >
              BASE y=153 (H=116)
            </text>
            <text
              x="73"
              y="18"
              fill="#9BB68B"
              fontSize="5.5"
              fontFamily="monospace"
            >
              73..95 (22)
            </text>
            <text
              x="134"
              y="18"
              fill="#9BB68B"
              fontSize="5.5"
              fontFamily="monospace"
            >
              134..156 (22)
            </text>
            <text
              x="97"
              y="79"
              fill="#DFC080"
              fontSize="5.5"
              fontFamily="monospace"
            >
              39x22
            </text>
          </svg>
        </div>
      </section>

      <section id="view-c" className={styles.section} data-testid="view-c">
        <h2 className={styles.sectionTitle}>C. Contour Analysis</h2>
        <p className={styles.note}>
          Outer silhouette stroke (<code>#9DBAC7</code>), R counter boundary (
          <code>#E49B8F</code>), quadratic Bézier control points (amber
          squares), and curve endpoints (green circles).
        </p>
        <div className={styles.canvasBox}>
          <svg
            viewBox={M02_SOURCE.viewBox}
            className={styles.markSvg}
            role="img"
            aria-label="M02 contour and bezier control points"
          >
            <path
              d={M02_SOURCE.outerPath}
              fill="rgba(230, 224, 212, 0.14)"
              stroke="#9DBAC7"
              strokeWidth="0.9"
            />
            <path
              d={M02_SOURCE.counterPath}
              fill="rgba(19, 20, 20, 0.85)"
              stroke="#E49B8F"
              strokeWidth="0.9"
            />
            <rect
              x={M02_SOURCE.crossbar.x}
              y={M02_SOURCE.crossbar.y}
              width={M02_SOURCE.crossbar.width}
              height={M02_SOURCE.crossbar.height}
              fill="rgba(199, 166, 107, 0.35)"
              stroke={M02_SOURCE.fills.brass}
              strokeWidth="0.9"
            />
            {/* Bezier handles */}
            <line
              x1="183"
              y1="37"
              x2="228"
              y2="37"
              stroke="#DFC080"
              strokeWidth="0.5"
              strokeDasharray="1.5 1.5"
            />
            <line
              x1="228"
              y1="37"
              x2="228"
              y2="75"
              stroke="#DFC080"
              strokeWidth="0.5"
              strokeDasharray="1.5 1.5"
            />
            <line
              x1="228"
              y1="75"
              x2="228"
              y2="100"
              stroke="#DFC080"
              strokeWidth="0.5"
              strokeDasharray="1.5 1.5"
            />
            <line
              x1="228"
              y1="100"
              x2="201"
              y2="110"
              stroke="#DFC080"
              strokeWidth="0.5"
              strokeDasharray="1.5 1.5"
            />

            {M02_CONTROL_POINTS.map((pt) =>
              pt.kind.endsWith("ctrl") ? (
                <rect
                  key={pt.id}
                  x={pt.x - 2}
                  y={pt.y - 2}
                  width="4"
                  height="4"
                  fill="#DFC080"
                />
              ) : (
                <circle key={pt.id} cx={pt.x} cy={pt.y} r="2" fill="#9BB68B" />
              )
            )}
            {M02_KEY_VERTICES.map((v) => (
              <circle key={v.id} cx={v.x} cy={v.y} r="1.8" fill="#E49B8F" />
            ))}
            <text
              x="232"
              y="39"
              fill="#DFC080"
              fontSize="5.5"
              fontFamily="monospace"
            >
              Q1(228,37)
            </text>
            <text
              x="232"
              y="77"
              fill="#9BB68B"
              fontSize="5.5"
              fontFamily="monospace"
            >
              (228,75)
            </text>
            <text
              x="232"
              y="102"
              fill="#DFC080"
              fontSize="5.5"
              fontFamily="monospace"
            >
              Q2(228,100)
            </text>
            <text
              x="206"
              y="114"
              fill="#9BB68B"
              fontSize="5.5"
              fontFamily="monospace"
            >
              (201,110)
            </text>
            <text
              x="168"
              y="101"
              fill="#E49B8F"
              fontSize="5.5"
              fontFamily="monospace"
            >
              (165,101)
            </text>
            <text
              x="235"
              y="155"
              fill="#E49B8F"
              fontSize="5.5"
              fontFamily="monospace"
            >
              (232,153)
            </text>
          </svg>
        </div>
      </section>

      <section id="view-d" className={styles.section} data-testid="view-d">
        <h2 className={styles.sectionTitle}>D. Shared Spine Analysis</h2>
        <p className={styles.note}>
          Conceptual H region (<code>x=73..156</code>), shared spine zone (
          <code>x=134..156</code>), lower-crotch step (
          <code>x=156..165, y=101..153</code>
          ), and candidate separation boundary at <code>x=156</code> (R left
          edge at <code>x=134</code>).
        </p>
        <div className={styles.canvasBox}>
          <svg
            viewBox={M02_SOURCE.viewBox}
            className={styles.markSvg}
            role="img"
            aria-label="M02 shared spine separation analysis"
          >
            <path
              d={M02_SOURCE.outerPath}
              fill={M02_SOURCE.fills.ivory}
              fillOpacity="0.35"
            />
            <path d={M02_SOURCE.counterPath} fill={M02_SOURCE.fills.canvas} />
            <rect
              x={M02_SOURCE.crossbar.x}
              y={M02_SOURCE.crossbar.y}
              width={M02_SOURCE.crossbar.width}
              height={M02_SOURCE.crossbar.height}
              fill={M02_SOURCE.fills.brass}
              fillOpacity="0.7"
            />
            {/* Shared spine zone */}
            <rect
              x="134"
              y="37"
              width="22"
              height="116"
              fill="rgba(157, 186, 199, 0.25)"
              stroke="#9DBAC7"
              strokeWidth="0.8"
            />
            {/* Lower crotch extension */}
            <rect
              x="156"
              y="101"
              width="9"
              height="52"
              fill="rgba(228, 155, 143, 0.35)"
              stroke="#E49B8F"
              strokeWidth="0.7"
            />
            {/* Candidate separation boundaries */}
            <line
              x1="134"
              y1="26"
              x2="134"
              y2="165"
              stroke="#9BB68B"
              strokeWidth="0.8"
              strokeDasharray="3 2"
            />
            <line
              x1="156"
              y1="26"
              x2="156"
              y2="165"
              stroke="#DFC080"
              strokeWidth="0.8"
              strokeDasharray="3 2"
            />
            <text
              x="73"
              y="172"
              fill="#9BB68B"
              fontSize="5.5"
              fontFamily="monospace"
            >
              H span (73..156)
            </text>
            <text
              x="156"
              y="172"
              fill="#DFC080"
              fontSize="5.5"
              fontFamily="monospace"
            >
              Split x=156 | Crotch +9 (156..165)
            </text>
          </svg>
        </div>
      </section>

      <section id="view-e" className={styles.section} data-testid="view-e">
        <h2 className={styles.sectionTitle}>E. Scale &amp; Legibility</h2>
        <p className={styles.note}>
          Original M02 rendered at display widths from <code>24px</code> to{" "}
          <code>360px</code> on Carbon without geometric simplification.
        </p>
        <div className={styles.scaleGrid}>
          {SCALE_SAMPLES.map((px) => (
            <div key={px} className={styles.scaleItem}>
              <span className={styles.scaleLabel}>{px}px</span>
              <div className={styles.scaleFrame} style={{ width: `${px}px` }}>
                <OriginalM02Mark label={`Original M02 at ${px}px width`} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
