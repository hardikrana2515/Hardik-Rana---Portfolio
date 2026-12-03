import type { Metadata } from "next";
import { M02_SOURCE } from "@/lib/m02-geometry";
import { H01_SPEC, R02_SPEC } from "@/lib/hr-glyphs";
import {
  A02_SPEC,
  K02_SPEC,
  N02_SPEC,
  type CustomGlyphSpec,
} from "@/lib/akn-glyphs";
import {
  D01_SPEC,
  D02_SPEC,
  D_CONTROL_POINTS,
  DI_COORDINATE_SYSTEM,
  I01_SPEC,
  I02_SPEC,
  type DIGlyphSpec,
} from "@/lib/di-glyphs";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "PRT-01B.3 / D & I Glyph Construction Laboratory",
  description:
    "Development-only static geometry comparison for custom D and I glyphs.",
  robots: {
    index: false,
    follow: false,
  },
};

function H01Svg({ capHeightPx }: { capHeightPx: number }) {
  return (
    <svg
      viewBox={H01_SPEC.viewBox}
      style={{
        height: `${capHeightPx}px`,
        width: `${(H01_SPEC.width / H01_SPEC.height) * capHeightPx}px`,
      }}
      className={styles.glyphSvg}
      role="img"
      aria-label="H01"
    >
      <path d={H01_SPEC.ivoryPath} fill={M02_SOURCE.fills.ivory} />
      <rect
        x={H01_SPEC.crossbar.x}
        y={H01_SPEC.crossbar.y}
        width={H01_SPEC.crossbar.width}
        height={H01_SPEC.crossbar.height}
        fill={M02_SOURCE.fills.brass}
      />
    </svg>
  );
}

function R02Svg({ capHeightPx }: { capHeightPx: number }) {
  return (
    <svg
      viewBox={R02_SPEC.viewBox}
      style={{
        height: `${capHeightPx}px`,
        width: `${(R02_SPEC.width / R02_SPEC.height) * capHeightPx}px`,
      }}
      className={styles.glyphSvg}
      role="img"
      aria-label="R02"
    >
      <path
        d={R02_SPEC.compoundPath}
        fill={M02_SOURCE.fills.ivory}
        fillRule="evenodd"
      />
    </svg>
  );
}

function GenericGlyphSvg({
  spec,
  capHeightPx,
}: {
  spec: CustomGlyphSpec | DIGlyphSpec;
  capHeightPx: number;
}) {
  return (
    <svg
      viewBox={spec.viewBox}
      style={{
        height: `${capHeightPx}px`,
        width: `${(spec.width / spec.height) * capHeightPx}px`,
      }}
      className={styles.glyphSvg}
      role="img"
      aria-label={spec.label}
    >
      <path
        d={spec.path}
        fill={M02_SOURCE.fills.ivory}
        fillRule={spec.hasCounter ? "evenodd" : undefined}
      />
    </svg>
  );
}

const SCALE_CAP_HEIGHTS = [24, 48, 96, 160] as const;

export default function DiGlyphsPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.kicker}>
          PRT-01B.3 / Development-Only Glyph Laboratory (noindex — exclude from
          production release)
        </p>
        <h1 className={styles.title}>Custom D &amp; I Glyph Engineering</h1>
        <p className={styles.subtitle}>
          Shared coordinate system: cap height{" "}
          <code>{DI_COORDINATE_SYSTEM.capHeight}</code> (<code>y=0..116</code>),
          stem <code>{DI_COORDINATE_SYSTEM.stemWidth}</code>, horizontal{" "}
          <code>{DI_COORDINATE_SYSTEM.horizontalBarRange}</code>.
        </p>
      </header>

      <nav className={styles.toc} aria-label="Laboratory views">
        <a href="#view-a">A. Reference</a>
        <a href="#view-b">B. D Candidates</a>
        <a href="#view-c">C. I Candidates</a>
        <a href="#view-d">D. Curved Geometry</a>
        <a href="#view-e">E. I Structure</a>
        <a href="#view-f">F. Consistency</a>
        <a href="#view-g">G. Pairings</a>
        <a href="#view-h">H. Scale</a>
        <a href="#view-i">I. Transparency</a>
      </nav>

      {/* A — Approved Identity Reference */}
      <section id="view-a" className={styles.section} data-testid="view-a">
        <h2 className={styles.sectionTitle}>
          A — Approved Identity Reference (H01, A02, R02, K02, N02)
        </h2>
        <div className={styles.canvasBox}>
          <div className={styles.pairRow}>
            <H01Svg capHeightPx={120} />
            <GenericGlyphSvg spec={A02_SPEC} capHeightPx={120} />
            <R02Svg capHeightPx={120} />
            <GenericGlyphSvg spec={K02_SPEC} capHeightPx={120} />
            <GenericGlyphSvg spec={N02_SPEC} capHeightPx={120} />
          </div>
        </div>
      </section>

      {/* B — D Candidate Comparison */}
      <section id="view-b" className={styles.section} data-testid="view-b">
        <h2 className={styles.sectionTitle}>B — D Candidate Comparison</h2>
        <div className={styles.twoCol}>
          {[D01_SPEC, D02_SPEC].map((spec) => (
            <div key={spec.id} className={styles.specimenCard}>
              <h3 className={styles.cardTitle}>{spec.label}</h3>
              <div className={styles.glyphFrame}>
                <GenericGlyphSvg spec={spec} capHeightPx={160} />
              </div>
              <p className={styles.meta}>
                width <code>{spec.width}</code> | counter{" "}
                <code>
                  {spec.counterBounds?.width}x{spec.counterBounds?.height}
                </code>{" "}
                | apex <code>{spec.curveThicknessSamples?.rightApex}</code> |
                shoulder <code>{spec.curveThicknessSamples?.shoulderT05}</code>
              </p>
              <p className={styles.note}>{spec.opticalNotes}</p>
            </div>
          ))}
        </div>
      </section>

      {/* C — I Candidate Comparison */}
      <section id="view-c" className={styles.section} data-testid="view-c">
        <h2 className={styles.sectionTitle}>C — I Candidate Comparison</h2>
        <div className={styles.twoCol}>
          {[I01_SPEC, I02_SPEC].map((spec) => (
            <div key={spec.id} className={styles.specimenCard}>
              <h3 className={styles.cardTitle}>{spec.label}</h3>
              <div className={styles.glyphFrame}>
                <GenericGlyphSvg spec={spec} capHeightPx={160} />
              </div>
              <p className={styles.meta}>
                width <code>{spec.width}</code> | stem{" "}
                <code>{spec.stemThickness}</code> | bars{" "}
                <code>{spec.horizontalBarThickness}</code>
              </p>
              <p className={styles.note}>{spec.opticalNotes}</p>
            </div>
          ))}
        </div>
      </section>

      {/* D — Curved Geometry Analysis */}
      <section id="view-d" className={styles.section} data-testid="view-d">
        <h2 className={styles.sectionTitle}>
          D — Curved Geometry Analysis (D02)
        </h2>
        <p className={styles.note}>
          Quadratic Bézier control points (amber squares), tangent apexes (green
          circles), top/bottom bars <code>20</code>, shoulder <code>22.86</code>
          , right apex <code>23</code>, overshoot <code>0</code>.
        </p>
        <div className={styles.canvasBox}>
          <svg
            viewBox="-16 -16 130 148"
            className={styles.constructionSvg}
            role="img"
            aria-label="D02 curved geometry construction"
          >
            <path
              d={D02_SPEC.path}
              fill={M02_SOURCE.fills.ivory}
              fillOpacity="0.85"
              fillRule="evenodd"
            />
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
            <line
              x1="44"
              y1="0"
              x2="94"
              y2="0"
              stroke="#DFC080"
              strokeWidth="0.6"
              strokeDasharray="1.5 1.5"
            />
            <line
              x1="94"
              y1="0"
              x2="94"
              y2="116"
              stroke="#DFC080"
              strokeWidth="0.6"
              strokeDasharray="1.5 1.5"
            />
            <line
              x1="44"
              y1="116"
              x2="94"
              y2="116"
              stroke="#DFC080"
              strokeWidth="0.6"
              strokeDasharray="1.5 1.5"
            />
            {D_CONTROL_POINTS.map((pt) =>
              pt.kind === "ctrl" ? (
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
              x="97"
              y="60"
              fill="#9BB68B"
              fontSize="5"
              fontFamily="monospace"
            >
              (94,58) t=23
            </text>
          </svg>
        </div>
      </section>

      {/* E — Structural Analysis (I01 & I02) */}
      <section id="view-e" className={styles.section} data-testid="view-e">
        <h2 className={styles.sectionTitle}>
          E — Structural Analysis (I01 &amp; I02)
        </h2>
        <div className={styles.twoCol}>
          {[I01_SPEC, I02_SPEC].map((spec) => (
            <div key={spec.id} className={styles.specimenCard}>
              <h3 className={styles.cardTitle}>{spec.id} Structure</h3>
              <div className={styles.canvasBox}>
                <svg
                  viewBox="-14 -14 82 144"
                  className={styles.constructionSvg}
                  role="img"
                  aria-label={`${spec.id} structural measurements`}
                >
                  <g
                    transform={
                      spec.id === "I01" ? "translate(16, 0)" : undefined
                    }
                  >
                    <path
                      d={spec.path}
                      fill={M02_SOURCE.fills.ivory}
                      fillOpacity="0.85"
                    />
                  </g>
                  <line
                    x1="-10"
                    y1="0"
                    x2="64"
                    y2="0"
                    stroke="#9DBAC7"
                    strokeWidth="0.7"
                  />
                  <line
                    x1="-10"
                    y1="116"
                    x2="64"
                    y2="116"
                    stroke="#9DBAC7"
                    strokeWidth="0.7"
                  />
                  <line
                    x1="16"
                    y1="-8"
                    x2="16"
                    y2="124"
                    stroke="#9BB68B"
                    strokeWidth="0.5"
                    strokeDasharray="2 2"
                  />
                  <line
                    x1="38"
                    y1="-8"
                    x2="38"
                    y2="124"
                    stroke="#9BB68B"
                    strokeWidth="0.5"
                    strokeDasharray="2 2"
                  />
                  <text
                    x="16"
                    y="124"
                    fill="#9BB68B"
                    fontSize="5"
                    fontFamily="monospace"
                  >
                    stem 22
                  </text>
                </svg>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* F — Optical Consistency (Glyph Inventory) */}
      <section id="view-f" className={styles.section} data-testid="view-f">
        <h2 className={styles.sectionTitle}>
          F — Optical Consistency (Glyph Inventory)
        </h2>
        <p className={styles.note}>
          Shared baseline at <code>120px</code> cap height (inventory order, not
          wordmark assembly): <code>H01</code>, <code>A02</code>,{" "}
          <code>R02</code>, <code>K02</code>, <code>N02</code>, <code>D02</code>
          , <code>I01</code>, <code>I02</code>.
        </p>
        <div className={styles.canvasBox}>
          <div className={styles.pairRow}>
            <H01Svg capHeightPx={120} />
            <GenericGlyphSvg spec={A02_SPEC} capHeightPx={120} />
            <R02Svg capHeightPx={120} />
            <GenericGlyphSvg spec={K02_SPEC} capHeightPx={120} />
            <GenericGlyphSvg spec={N02_SPEC} capHeightPx={120} />
            <GenericGlyphSvg spec={D02_SPEC} capHeightPx={120} />
            <GenericGlyphSvg spec={I01_SPEC} capHeightPx={120} />
            <GenericGlyphSvg spec={I02_SPEC} capHeightPx={120} />
          </div>
        </div>
      </section>

      {/* G — Diagnostic Pairings */}
      <section id="view-g" className={styles.section} data-testid="view-g">
        <h2 className={styles.sectionTitle}>G — Diagnostic Pairings</h2>
        <p className={styles.note}>
          Neutral <code>14px</code> diagnostic spacing comparing{" "}
          <code>I01</code> and <code>I02</code> alongside <code>D02</code>,{" "}
          <code>K02</code>, <code>N02</code>, <code>H01</code>, <code>R02</code>
          , and <code>A02</code>.
        </p>
        <div className={styles.pairingsGrid}>
          {[
            {
              label: "HD",
              els: [
                <H01Svg key="1" capHeightPx={68} />,
                <GenericGlyphSvg key="2" spec={D02_SPEC} capHeightPx={68} />,
              ],
            },
            {
              label: "DH",
              els: [
                <GenericGlyphSvg key="1" spec={D02_SPEC} capHeightPx={68} />,
                <H01Svg key="2" capHeightPx={68} />,
              ],
            },
            {
              label: "RD",
              els: [
                <R02Svg key="1" capHeightPx={68} />,
                <GenericGlyphSvg key="2" spec={D02_SPEC} capHeightPx={68} />,
              ],
            },
            {
              label: "DR",
              els: [
                <GenericGlyphSvg key="1" spec={D02_SPEC} capHeightPx={68} />,
                <R02Svg key="2" capHeightPx={68} />,
              ],
            },
            {
              label: "AD",
              els: [
                <GenericGlyphSvg key="1" spec={A02_SPEC} capHeightPx={68} />,
                <GenericGlyphSvg key="2" spec={D02_SPEC} capHeightPx={68} />,
              ],
            },
            {
              label: "DA",
              els: [
                <GenericGlyphSvg key="1" spec={D02_SPEC} capHeightPx={68} />,
                <GenericGlyphSvg key="2" spec={A02_SPEC} capHeightPx={68} />,
              ],
            },
            {
              label: "DI (I01)",
              els: [
                <GenericGlyphSvg key="1" spec={D02_SPEC} capHeightPx={68} />,
                <GenericGlyphSvg key="2" spec={I01_SPEC} capHeightPx={68} />,
              ],
            },
            {
              label: "DI (I02)",
              els: [
                <GenericGlyphSvg key="1" spec={D02_SPEC} capHeightPx={68} />,
                <GenericGlyphSvg key="2" spec={I02_SPEC} capHeightPx={68} />,
              ],
            },
            {
              label: "ID (I01)",
              els: [
                <GenericGlyphSvg key="1" spec={I01_SPEC} capHeightPx={68} />,
                <GenericGlyphSvg key="2" spec={D02_SPEC} capHeightPx={68} />,
              ],
            },
            {
              label: "ID (I02)",
              els: [
                <GenericGlyphSvg key="1" spec={I02_SPEC} capHeightPx={68} />,
                <GenericGlyphSvg key="2" spec={D02_SPEC} capHeightPx={68} />,
              ],
            },
            {
              label: "IK (I01)",
              els: [
                <GenericGlyphSvg key="1" spec={I01_SPEC} capHeightPx={68} />,
                <GenericGlyphSvg key="2" spec={K02_SPEC} capHeightPx={68} />,
              ],
            },
            {
              label: "IK (I02)",
              els: [
                <GenericGlyphSvg key="1" spec={I02_SPEC} capHeightPx={68} />,
                <GenericGlyphSvg key="2" spec={K02_SPEC} capHeightPx={68} />,
              ],
            },
            {
              label: "KI (I02)",
              els: [
                <GenericGlyphSvg key="1" spec={K02_SPEC} capHeightPx={68} />,
                <GenericGlyphSvg key="2" spec={I02_SPEC} capHeightPx={68} />,
              ],
            },
            {
              label: "IN (I02)",
              els: [
                <GenericGlyphSvg key="1" spec={I02_SPEC} capHeightPx={68} />,
                <GenericGlyphSvg key="2" spec={N02_SPEC} capHeightPx={68} />,
              ],
            },
            {
              label: "NI (I02)",
              els: [
                <GenericGlyphSvg key="1" spec={N02_SPEC} capHeightPx={68} />,
                <GenericGlyphSvg key="2" spec={I02_SPEC} capHeightPx={68} />,
              ],
            },
            {
              label: "DIK (I01)",
              els: [
                <GenericGlyphSvg key="1" spec={D02_SPEC} capHeightPx={68} />,
                <GenericGlyphSvg key="2" spec={I01_SPEC} capHeightPx={68} />,
                <GenericGlyphSvg key="3" spec={K02_SPEC} capHeightPx={68} />,
              ],
            },
            {
              label: "DIK (I02)",
              els: [
                <GenericGlyphSvg key="1" spec={D02_SPEC} capHeightPx={68} />,
                <GenericGlyphSvg key="2" spec={I02_SPEC} capHeightPx={68} />,
                <GenericGlyphSvg key="3" spec={K02_SPEC} capHeightPx={68} />,
              ],
            },
          ].map((pair) => (
            <div key={pair.label} className={styles.specimenCard}>
              <h3 className={styles.cardTitle}>{pair.label}</h3>
              <div className={styles.diagPair}>{pair.els}</div>
            </div>
          ))}
        </div>
      </section>

      {/* H — Scale & Legibility */}
      <section id="view-h" className={styles.section} data-testid="view-h">
        <h2 className={styles.sectionTitle}>H — Scale &amp; Legibility</h2>
        <div className={styles.scaleList}>
          {SCALE_CAP_HEIGHTS.map((px) => (
            <div key={px} className={styles.scaleRow}>
              <span className={styles.scaleLabel}>{px}px cap</span>
              <div className={styles.scaleGroup}>
                <GenericGlyphSvg spec={D01_SPEC} capHeightPx={px} />
                <GenericGlyphSvg spec={D02_SPEC} capHeightPx={px} />
                <GenericGlyphSvg spec={I01_SPEC} capHeightPx={px} />
                <GenericGlyphSvg spec={I02_SPEC} capHeightPx={px} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* I — Counter Transparency */}
      <section id="view-i" className={styles.section} data-testid="view-i">
        <h2 className={styles.sectionTitle}>I — Counter Transparency</h2>
        <div className={styles.threeCol}>
          {[
            { name: "Carbon (#131414)", bg: "#131414" },
            { name: "Raised Surface (#343630)", bg: "#343630" },
            { name: "Diagnostic Slate (#202B30)", bg: "#202B30" },
          ].map((surface) => (
            <div key={surface.name} className={styles.specimenCard}>
              <h3 className={styles.cardTitle}>{surface.name}</h3>
              <div
                className={styles.surfaceBox}
                style={{ backgroundColor: surface.bg }}
              >
                <GenericGlyphSvg spec={D01_SPEC} capHeightPx={80} />
                <GenericGlyphSvg spec={D02_SPEC} capHeightPx={80} />
                <GenericGlyphSvg spec={I02_SPEC} capHeightPx={80} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
