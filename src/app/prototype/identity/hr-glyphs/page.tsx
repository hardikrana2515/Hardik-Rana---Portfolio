import type { Metadata } from "next";
import { M02_SOURCE } from "@/lib/m02-geometry";
import {
  GLYPH_SYSTEM,
  H01_SPEC,
  H02_SPEC,
  M02_RECONSTRUCTION,
  R01_SPEC,
  R02_SPEC,
  type HGylphSpec,
  type RGlyphSpec,
} from "@/lib/hr-glyphs";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "PRT-01B.1 / H & R Glyph Construction Laboratory",
  description:
    "Development-only static geometry comparison for custom H and R glyphs.",
  robots: {
    index: false,
    follow: false,
  },
};

function OriginalM02Svg({ label }: { label: string }) {
  return (
    <svg
      viewBox={M02_SOURCE.viewBox}
      className={styles.m02Svg}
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

function HGlyphSvg({
  spec,
  capHeightPx,
}: {
  spec: HGylphSpec;
  capHeightPx?: number;
}) {
  const style = capHeightPx
    ? {
        height: `${capHeightPx}px`,
        width: `${(spec.width / spec.height) * capHeightPx}px`,
      }
    : undefined;
  return (
    <svg
      viewBox={spec.viewBox}
      className={capHeightPx ? styles.scaledGlyph : styles.glyphSvg}
      style={style}
      role="img"
      aria-label={spec.label}
    >
      <path d={spec.ivoryPath} fill={M02_SOURCE.fills.ivory} />
      <rect
        x={spec.crossbar.x}
        y={spec.crossbar.y}
        width={spec.crossbar.width}
        height={spec.crossbar.height}
        fill={M02_SOURCE.fills.brass}
      />
    </svg>
  );
}

function RGlyphSvg({
  spec,
  mode = "painted",
  counterFill = M02_SOURCE.fills.canvas,
  capHeightPx,
}: {
  spec: RGlyphSpec;
  mode?: "painted" | "transparent";
  counterFill?: string;
  capHeightPx?: number;
}) {
  const style = capHeightPx
    ? {
        height: `${capHeightPx}px`,
        width: `${(spec.width / spec.height) * capHeightPx}px`,
      }
    : undefined;
  return (
    <svg
      viewBox={spec.viewBox}
      className={capHeightPx ? styles.scaledGlyph : styles.glyphSvg}
      style={style}
      role="img"
      aria-label={`${spec.label} (${mode})`}
    >
      {mode === "transparent" ? (
        <path
          d={spec.compoundPath}
          fill={M02_SOURCE.fills.ivory}
          fillRule="evenodd"
        />
      ) : (
        <>
          <path d={spec.outerPath} fill={M02_SOURCE.fills.ivory} />
          <path d={spec.counterPathCW} fill={counterFill} />
        </>
      )}
    </svg>
  );
}

const SCALE_CAP_HEIGHTS = [24, 48, 96, 160] as const;

export default function HrGlyphsPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.kicker}>
          PRT-01B.1 / Development-Only Glyph Laboratory (noindex — exclude from
          production release)
        </p>
        <h1 className={styles.title}>Custom H &amp; R Glyph Engineering</h1>
        <p className={styles.subtitle}>
          Glyph-local coordinate system: cap height{" "}
          <code>{GLYPH_SYSTEM.capHeight}</code> (cap line <code>y=0</code>,
          baseline <code>y=116</code>), primary stem{" "}
          <code>{GLYPH_SYSTEM.stemWidth}</code> units.
        </p>
      </header>

      <nav className={styles.toc} aria-label="Glyph laboratory sections">
        <a href="#view-a">A. Original M02</a>
        <a href="#view-b">B. H Candidates</a>
        <a href="#view-c">C. R Candidates</a>
        <a href="#view-d">D. Construction</a>
        <a href="#view-e">E. Independent Pair</a>
        <a href="#view-f">F. Fused Reconstruction</a>
        <a href="#view-g">G. Scale &amp; Legibility</a>
        <a href="#view-h">H. Counter Transparency</a>
      </nav>

      {/* A — Original Identity Reference */}
      <section id="view-a" className={styles.section} data-testid="view-a">
        <h2 className={styles.sectionTitle}>A — Original Identity Reference</h2>
        <p className={styles.note}>
          Unmodified <code>m02-hr.svg</code> (<code>viewBox 0 0 300 190</code>)
          on Carbon <code>#131414</code>.
        </p>
        <div className={styles.canvasBox}>
          <OriginalM02Svg label="Original M02 HR monogram" />
        </div>
      </section>

      {/* B — H Candidate Comparison */}
      <section id="view-b" className={styles.section} data-testid="view-b">
        <h2 className={styles.sectionTitle}>B — H Candidate Comparison</h2>
        <div className={styles.twoCol}>
          {[H01_SPEC, H02_SPEC].map((spec) => (
            <div key={spec.id} className={styles.specimenCard}>
              <h3 className={styles.cardTitle}>{spec.label}</h3>
              <div className={styles.glyphFrame}>
                <HGlyphSvg spec={spec} capHeightPx={160} />
              </div>
              <p className={styles.meta}>
                viewBox <code>{spec.viewBox}</code> | crossbar{" "}
                <code>
                  {spec.crossbar.width}x{spec.crossbar.height}
                </code>{" "}
                at <code>y={spec.crossbar.y}</code>
              </p>
              <p className={styles.note}>{spec.notes}</p>
            </div>
          ))}
        </div>
      </section>

      {/* C — R Candidate Comparison */}
      <section id="view-c" className={styles.section} data-testid="view-c">
        <h2 className={styles.sectionTitle}>C — R Candidate Comparison</h2>
        <div className={styles.twoCol}>
          {[R01_SPEC, R02_SPEC].map((spec) => (
            <div key={spec.id} className={styles.specimenCard}>
              <h3 className={styles.cardTitle}>{spec.label}</h3>
              <div className={styles.glyphFrame}>
                <RGlyphSvg spec={spec} capHeightPx={160} />
              </div>
              <p className={styles.meta}>
                viewBox <code>{spec.viewBox}</code> | stem{" "}
                <code>
                  {spec.id === "R01" ? "22 upper / 31 lower" : "22 uniform"}
                </code>
              </p>
              <p className={styles.note}>{spec.notes}</p>
            </div>
          ))}
        </div>
      </section>

      {/* D — Geometric Construction */}
      <section id="view-d" className={styles.section} data-testid="view-d">
        <h2 className={styles.sectionTitle}>D — Geometric Construction</h2>
        <p className={styles.note}>
          Glyph-local cap line (<code>y=0</code>), baseline (<code>y=116</code>
          ), stem widths (<code>22</code>), H crossbar (<code>39x22</code>), R
          counter (<code>49x37</code>), and quadratic Bézier control points.
        </p>
        <div className={styles.twoCol}>
          <div className={styles.canvasBox}>
            <svg
              viewBox="-16 -16 115 148"
              className={styles.constructionSvg}
              role="img"
              aria-label="H01 geometric construction"
            >
              <path
                d={H01_SPEC.ivoryPath}
                fill={M02_SOURCE.fills.ivory}
                fillOpacity="0.85"
              />
              <rect
                x={H01_SPEC.crossbar.x}
                y={H01_SPEC.crossbar.y}
                width={H01_SPEC.crossbar.width}
                height={H01_SPEC.crossbar.height}
                fill={M02_SOURCE.fills.brass}
              />
              <line
                x1="-12"
                y1="0"
                x2="95"
                y2="0"
                stroke="#9DBAC7"
                strokeWidth="0.7"
              />
              <line
                x1="-12"
                y1="116"
                x2="95"
                y2="116"
                stroke="#9DBAC7"
                strokeWidth="0.7"
              />
              <line
                x1="22"
                y1="-8"
                x2="22"
                y2="124"
                stroke="#9BB68B"
                strokeWidth="0.5"
                strokeDasharray="2 2"
              />
              <line
                x1="61"
                y1="-8"
                x2="61"
                y2="124"
                stroke="#9BB68B"
                strokeWidth="0.5"
                strokeDasharray="2 2"
              />
              <text
                x="-12"
                y="-4"
                fill="#9DBAC7"
                fontSize="5"
                fontFamily="monospace"
              >
                y=0 (CAP)
              </text>
              <text
                x="-12"
                y="124"
                fill="#9DBAC7"
                fontSize="5"
                fontFamily="monospace"
              >
                y=116 (BASE)
              </text>
              <text
                x="24"
                y="43"
                fill="#DFC080"
                fontSize="5"
                fontFamily="monospace"
              >
                39x22
              </text>
            </svg>
          </div>
          <div className={styles.canvasBox}>
            <svg
              viewBox="-16 -16 130 148"
              className={styles.constructionSvg}
              role="img"
              aria-label="R02 geometric construction"
            >
              <path
                d={R02_SPEC.outerPath}
                fill={M02_SOURCE.fills.ivory}
                fillOpacity="0.85"
              />
              <path d={R02_SPEC.counterPathCW} fill={M02_SOURCE.fills.canvas} />
              <line
                x1="-12"
                y1="0"
                x2="110"
                y2="0"
                stroke="#9DBAC7"
                strokeWidth="0.7"
              />
              <line
                x1="-12"
                y1="116"
                x2="110"
                y2="116"
                stroke="#9DBAC7"
                strokeWidth="0.7"
              />
              <line
                x1="22"
                y1="-8"
                x2="22"
                y2="124"
                stroke="#9BB68B"
                strokeWidth="0.5"
                strokeDasharray="2 2"
              />
              <rect
                x="22"
                y="20"
                width="49"
                height="37"
                fill="none"
                stroke="#E49B8F"
                strokeWidth="0.6"
                strokeDasharray="2 2"
              />
              <rect x="92" y="-2" width="4" height="4" fill="#DFC080" />
              <rect x="92" y="61" width="4" height="4" fill="#DFC080" />
              <circle cx="94" cy="38" r="2" fill="#9BB68B" />
              <circle cx="67" cy="73" r="2" fill="#9BB68B" />
              <text
                x="24"
                y="17"
                fill="#E49B8F"
                fontSize="5"
                fontFamily="monospace"
              >
                49x37 counter
              </text>
              <text
                x="68"
                y="72"
                fill="#9BB68B"
                fontSize="5"
                fontFamily="monospace"
              >
                (67,73)
              </text>
              <text
                x="96"
                y="4"
                fill="#DFC080"
                fontSize="5"
                fontFamily="monospace"
              >
                Q(94,0)
              </text>
            </svg>
          </div>
        </div>
      </section>

      {/* E — Independent Glyph Pair */}
      <section id="view-e" className={styles.section} data-testid="view-e">
        <h2 className={styles.sectionTitle}>E — Independent Glyph Pair</h2>
        <p className={styles.note}>
          Diagnostic side-by-side comparison at <code>120px</code> cap height
          with neutral <code>24px</code> separation (not final wordmark
          kerning).
        </p>
        <div className={styles.twoCol}>
          <div className={styles.specimenCard}>
            <h3 className={styles.cardTitle}>Source-Derived (H01 + R01)</h3>
            <div className={styles.pairFrame}>
              <HGlyphSvg spec={H01_SPEC} capHeightPx={120} />
              <RGlyphSvg spec={R01_SPEC} capHeightPx={120} />
            </div>
          </div>
          <div className={styles.specimenCard}>
            <h3 className={styles.cardTitle}>Refined Pair (H01 + R02)</h3>
            <div className={styles.pairFrame}>
              <HGlyphSvg spec={H01_SPEC} capHeightPx={120} />
              <RGlyphSvg spec={R02_SPEC} capHeightPx={120} />
            </div>
          </div>
        </div>
      </section>

      {/* F — Fused Reconstruction */}
      <section id="view-f" className={styles.section} data-testid="view-f">
        <h2 className={styles.sectionTitle}>F — Fused Reconstruction</h2>
        <p className={styles.note}>
          Reassembling independent <code>H01</code> at{" "}
          <code>{M02_RECONSTRUCTION.hTransform}</code> and <code>R01</code> at{" "}
          <code>{M02_RECONSTRUCTION.rTransform}</code> reproduces the exact M02
          outer silhouette, counter, and crossbar.
        </p>
        <div className={styles.threeCol}>
          <div className={styles.specimenCard}>
            <h3 className={styles.cardTitle}>Original M02</h3>
            <div className={styles.canvasBox}>
              <OriginalM02Svg label="Original M02" />
            </div>
          </div>
          <div className={styles.specimenCard}>
            <h3 className={styles.cardTitle}>Reconstructed (H01 + R01)</h3>
            <div className={styles.canvasBox}>
              <svg
                viewBox={M02_RECONSTRUCTION.viewBox}
                className={styles.m02Svg}
                role="img"
                aria-label="Reconstructed M02 from H01 and R01"
              >
                <g transform={M02_RECONSTRUCTION.hTransform}>
                  <path d={H01_SPEC.ivoryPath} fill={M02_SOURCE.fills.ivory} />
                </g>
                <g transform={M02_RECONSTRUCTION.rTransform}>
                  <path d={R01_SPEC.outerPath} fill={M02_SOURCE.fills.ivory} />
                  <path
                    d={R01_SPEC.counterPathCW}
                    fill={M02_SOURCE.fills.canvas}
                  />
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
            </div>
          </div>
          <div className={styles.specimenCard}>
            <h3 className={styles.cardTitle}>Shared Spine Overlap</h3>
            <div className={styles.canvasBox}>
              <svg
                viewBox={M02_RECONSTRUCTION.viewBox}
                className={styles.m02Svg}
                role="img"
                aria-label="Shared spine overlap visualization"
              >
                <g transform={M02_RECONSTRUCTION.hTransform}>
                  <path
                    d={H01_SPEC.ivoryPath}
                    fill="#9BB68B"
                    fillOpacity="0.45"
                  />
                </g>
                <g transform={M02_RECONSTRUCTION.rTransform}>
                  <path
                    d={R01_SPEC.outerPath}
                    fill="#9DBAC7"
                    fillOpacity="0.45"
                  />
                  <path
                    d={R01_SPEC.counterPathCW}
                    fill={M02_SOURCE.fills.canvas}
                  />
                </g>
                <rect
                  x={M02_RECONSTRUCTION.sharedSpineBoundsInM02.x}
                  y={M02_RECONSTRUCTION.sharedSpineBoundsInM02.y}
                  width={M02_RECONSTRUCTION.sharedSpineBoundsInM02.width}
                  height={M02_RECONSTRUCTION.sharedSpineBoundsInM02.height}
                  fill="none"
                  stroke="#DFC080"
                  strokeWidth="0.9"
                />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* G — Scale & Legibility */}
      <section id="view-g" className={styles.section} data-testid="view-g">
        <h2 className={styles.sectionTitle}>G — Scale &amp; Legibility</h2>
        <p className={styles.note}>
          Consistent cap-height scaling (<code>24px</code>, <code>48px</code>,{" "}
          <code>96px</code>, <code>160px</code>) comparing <code>H01</code> and{" "}
          <code>R02</code> without viewBox whitespace distortion.
        </p>
        <div className={styles.scaleList}>
          {SCALE_CAP_HEIGHTS.map((px) => (
            <div key={px} className={styles.scaleRow}>
              <span className={styles.scaleLabel}>{px}px cap</span>
              <div className={styles.scalePair}>
                <HGlyphSvg spec={H01_SPEC} capHeightPx={px} />
                <RGlyphSvg spec={R02_SPEC} capHeightPx={px} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* H — Counter Transparency */}
      <section id="view-h" className={styles.section} data-testid="view-h">
        <h2 className={styles.sectionTitle}>H — Counter Transparency</h2>
        <p className={styles.note}>
          Comparing painted Carbon counter (<code>#131414</code>) vs genuine
          transparent compound path (<code>fillRule=&quot;evenodd&quot;</code>)
          across Carbon, Raised Surface (<code>#343630</code>), and Light
          Diagnostic (<code>#E6E0D4</code>) backgrounds.
        </p>
        <div className={styles.threeCol}>
          {[
            { name: "Carbon (#131414)", bg: "#131414" },
            { name: "Raised Surface (#343630)", bg: "#343630" },
            { name: "Light Diagnostic (#D8D3C8)", bg: "#D8D3C8" },
          ].map((surface) => (
            <div key={surface.name} className={styles.specimenCard}>
              <h3 className={styles.cardTitle}>{surface.name}</h3>
              <div
                className={styles.counterCompare}
                style={{ backgroundColor: surface.bg }}
              >
                <div>
                  <span className={styles.subLabel}>Painted (#131414)</span>
                  <RGlyphSvg spec={R01_SPEC} mode="painted" capHeightPx={96} />
                </div>
                <div>
                  <span className={styles.subLabel}>Transparent (evenodd)</span>
                  <RGlyphSvg
                    spec={R01_SPEC}
                    mode="transparent"
                    capHeightPx={96}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
