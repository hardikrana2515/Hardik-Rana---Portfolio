import type { Metadata } from "next";
import { M02_SOURCE } from "@/lib/m02-geometry";
import { H01_SPEC, R02_SPEC } from "@/lib/hr-glyphs";
import {
  A01_SPEC,
  A02_SPEC,
  AKN_COORDINATE_SYSTEM,
  K01_SPEC,
  K02_SPEC,
  N01_SPEC,
  N02_SPEC,
  type CustomGlyphSpec,
} from "@/lib/akn-glyphs";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "PRT-01B.2 / A, K & N Glyph Construction Laboratory",
  description:
    "Development-only static geometry comparison for custom A, K, and N glyphs.",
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

function CustomGlyphSvg({
  spec,
  capHeightPx,
}: {
  spec: CustomGlyphSpec;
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

export default function AknGlyphsPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.kicker}>
          PRT-01B.2 / Development-Only Glyph Laboratory (noindex — exclude from
          production release)
        </p>
        <h1 className={styles.title}>Custom A, K &amp; N Glyph Engineering</h1>
        <p className={styles.subtitle}>
          Shared coordinate system: cap height{" "}
          <code>{AKN_COORDINATE_SYSTEM.capHeight}</code> (<code>y=0..116</code>
          ), primary stem <code>{AKN_COORDINATE_SYSTEM.stemWidth}</code>,
          reference horizontal{" "}
          <code>{AKN_COORDINATE_SYSTEM.horizontalBarRange}</code>.
        </p>
      </header>

      <nav className={styles.toc} aria-label="Laboratory views">
        <a href="#view-a">A. Reference</a>
        <a href="#view-b">B. A Candidates</a>
        <a href="#view-c">C. K Candidates</a>
        <a href="#view-d">D. N Candidates</a>
        <a href="#view-e">E. Diagonals</a>
        <a href="#view-f">F. Consistency</a>
        <a href="#view-g">G. Pairings</a>
        <a href="#view-h">H. Scale</a>
        <a href="#view-i">I. Transparency</a>
      </nav>

      {/* A — Approved Reference */}
      <section id="view-a" className={styles.section} data-testid="view-a">
        <h2 className={styles.sectionTitle}>
          A — Approved Reference (H01 &amp; R02)
        </h2>
        <div className={styles.canvasBox}>
          <div className={styles.pairRow}>
            <H01Svg capHeightPx={140} />
            <R02Svg capHeightPx={140} />
          </div>
        </div>
      </section>

      {/* B — A Candidate Comparison */}
      <section id="view-b" className={styles.section} data-testid="view-b">
        <h2 className={styles.sectionTitle}>B — A Candidate Comparison</h2>
        <div className={styles.twoCol}>
          {[A01_SPEC, A02_SPEC].map((spec) => (
            <div key={spec.id} className={styles.specimenCard}>
              <h3 className={styles.cardTitle}>{spec.label}</h3>
              <div className={styles.glyphFrame}>
                <CustomGlyphSvg spec={spec} capHeightPx={160} />
              </div>
              <p className={styles.meta}>
                width <code>{spec.width}</code> | perp leg{" "}
                <code>{spec.perpendicularDiagonalThickness}</code> | counter{" "}
                <code>
                  {spec.counterBounds?.width}x{spec.counterBounds?.height}
                </code>
              </p>
              <p className={styles.note}>{spec.opticalNotes}</p>
            </div>
          ))}
        </div>
      </section>

      {/* C — K Candidate Comparison */}
      <section id="view-c" className={styles.section} data-testid="view-c">
        <h2 className={styles.sectionTitle}>C — K Candidate Comparison</h2>
        <div className={styles.twoCol}>
          {[K01_SPEC, K02_SPEC].map((spec) => (
            <div key={spec.id} className={styles.specimenCard}>
              <h3 className={styles.cardTitle}>{spec.label}</h3>
              <div className={styles.glyphFrame}>
                <CustomGlyphSvg spec={spec} capHeightPx={160} />
              </div>
              <p className={styles.meta}>
                width <code>{spec.width}</code> | perp arms{" "}
                <code>{spec.perpendicularDiagonalThickness}</code> | angle{" "}
                <code>{spec.diagonalAnglesDeg}</code>
              </p>
              <p className={styles.note}>{spec.opticalNotes}</p>
            </div>
          ))}
        </div>
      </section>

      {/* D — N Candidate Comparison */}
      <section id="view-d" className={styles.section} data-testid="view-d">
        <h2 className={styles.sectionTitle}>D — N Candidate Comparison</h2>
        <div className={styles.twoCol}>
          {[N01_SPEC, N02_SPEC].map((spec) => (
            <div key={spec.id} className={styles.specimenCard}>
              <h3 className={styles.cardTitle}>{spec.label}</h3>
              <div className={styles.glyphFrame}>
                <CustomGlyphSvg spec={spec} capHeightPx={160} />
              </div>
              <p className={styles.meta}>
                width <code>{spec.width}</code> | perp diag{" "}
                <code>{spec.perpendicularDiagonalThickness}</code> | angle{" "}
                <code>{spec.diagonalAnglesDeg}</code>
              </p>
              <p className={styles.note}>{spec.opticalNotes}</p>
            </div>
          ))}
        </div>
      </section>

      {/* E — Diagonal Construction */}
      <section id="view-e" className={styles.section} data-testid="view-e">
        <h2 className={styles.sectionTitle}>E — Diagonal Construction</h2>
        <p className={styles.note}>
          Refined candidates (<code>A02</code>, <code>K02</code>,{" "}
          <code>N02</code>) with cap line (<code>y=0</code>), baseline (
          <code>y=116</code>), apex/junction points, and counter bounds.
        </p>
        <div className={styles.threeCol}>
          {[A02_SPEC, K02_SPEC, N02_SPEC].map((spec) => (
            <div key={spec.id} className={styles.specimenCard}>
              <h3 className={styles.cardTitle}>{spec.id} Geometry</h3>
              <div className={styles.canvasBox}>
                <svg
                  viewBox={`-12 -14 ${spec.width + 24} 144`}
                  className={styles.constructionSvg}
                  role="img"
                  aria-label={`${spec.id} construction`}
                >
                  <path
                    d={spec.path}
                    fill={M02_SOURCE.fills.ivory}
                    fillOpacity="0.85"
                    fillRule={spec.hasCounter ? "evenodd" : undefined}
                  />
                  <line
                    x1="-10"
                    y1="0"
                    x2={spec.width + 10}
                    y2="0"
                    stroke="#9DBAC7"
                    strokeWidth="0.7"
                  />
                  <line
                    x1="-10"
                    y1="116"
                    x2={spec.width + 10}
                    y2="116"
                    stroke="#9DBAC7"
                    strokeWidth="0.7"
                  />
                  {spec.id === "A02" && (
                    <>
                      <circle cx="48" cy="27" r="2" fill="#DFC080" />
                      <text
                        x="51"
                        y="29"
                        fill="#DFC080"
                        fontSize="5"
                        fontFamily="monospace"
                      >
                        (48,27)
                      </text>
                    </>
                  )}
                  {spec.id === "K02" && (
                    <>
                      <circle cx="44" cy="56" r="2" fill="#DFC080" />
                      <text
                        x="47"
                        y="58"
                        fill="#DFC080"
                        fontSize="5"
                        fontFamily="monospace"
                      >
                        (44,56)
                      </text>
                    </>
                  )}
                  {spec.id === "N02" && (
                    <>
                      <circle cx="21" cy="37" r="2" fill="#DFC080" />
                      <circle cx="75" cy="79" r="2" fill="#9BB68B" />
                      <text
                        x="24"
                        y="39"
                        fill="#DFC080"
                        fontSize="5"
                        fontFamily="monospace"
                      >
                        (21,37)
                      </text>
                    </>
                  )}
                  <text
                    x="-8"
                    y="-3"
                    fill="#9DBAC7"
                    fontSize="5"
                    fontFamily="monospace"
                  >
                    y=0
                  </text>
                  <text
                    x="-8"
                    y="124"
                    fill="#9DBAC7"
                    fontSize="5"
                    fontFamily="monospace"
                  >
                    y=116
                  </text>
                </svg>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* F — Optical Consistency */}
      <section id="view-f" className={styles.section} data-testid="view-f">
        <h2 className={styles.sectionTitle}>
          F — Optical Consistency (Shared Baseline)
        </h2>
        <p className={styles.note}>
          Comparing <code>H01</code>, <code>A02</code>, <code>R02</code>,{" "}
          <code>K02</code>, and <code>N02</code> at identical <code>120px</code>{" "}
          cap height.
        </p>
        <div className={styles.canvasBox}>
          <div className={styles.baselineRow}>
            <H01Svg capHeightPx={120} />
            <CustomGlyphSvg spec={A02_SPEC} capHeightPx={120} />
            <R02Svg capHeightPx={120} />
            <CustomGlyphSvg spec={K02_SPEC} capHeightPx={120} />
            <CustomGlyphSvg spec={N02_SPEC} capHeightPx={120} />
          </div>
        </div>
      </section>

      {/* G — Diagnostic Pairings */}
      <section id="view-g" className={styles.section} data-testid="view-g">
        <h2 className={styles.sectionTitle}>
          G — Diagnostic Pairings &amp; Repeated A
        </h2>
        <p className={styles.note}>
          Neutral <code>14px</code> diagnostic spacing (not final wordmark
          kerning).
        </p>
        <div className={styles.pairingsGrid}>
          {[
            {
              label: "HA",
              els: [
                <H01Svg key="1" capHeightPx={72} />,
                <CustomGlyphSvg key="2" spec={A02_SPEC} capHeightPx={72} />,
              ],
            },
            {
              label: "AR",
              els: [
                <CustomGlyphSvg key="1" spec={A02_SPEC} capHeightPx={72} />,
                <R02Svg key="2" capHeightPx={72} />,
              ],
            },
            {
              label: "RK",
              els: [
                <R02Svg key="1" capHeightPx={72} />,
                <CustomGlyphSvg key="2" spec={K02_SPEC} capHeightPx={72} />,
              ],
            },
            {
              label: "KN",
              els: [
                <CustomGlyphSvg key="1" spec={K02_SPEC} capHeightPx={72} />,
                <CustomGlyphSvg key="2" spec={N02_SPEC} capHeightPx={72} />,
              ],
            },
            {
              label: "AN",
              els: [
                <CustomGlyphSvg key="1" spec={A02_SPEC} capHeightPx={72} />,
                <CustomGlyphSvg key="2" spec={N02_SPEC} capHeightPx={72} />,
              ],
            },
            {
              label: "A · A · A",
              els: [
                <CustomGlyphSvg key="1" spec={A02_SPEC} capHeightPx={72} />,
                <CustomGlyphSvg key="2" spec={A02_SPEC} capHeightPx={72} />,
                <CustomGlyphSvg key="3" spec={A02_SPEC} capHeightPx={72} />,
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
        <h2 className={styles.sectionTitle}>H — Scale and Legibility</h2>
        <div className={styles.scaleList}>
          {SCALE_CAP_HEIGHTS.map((px) => (
            <div key={px} className={styles.scaleRow}>
              <span className={styles.scaleLabel}>{px}px cap</span>
              <div className={styles.scaleGroup}>
                <H01Svg capHeightPx={px} />
                <CustomGlyphSvg spec={A02_SPEC} capHeightPx={px} />
                <R02Svg capHeightPx={px} />
                <CustomGlyphSvg spec={K02_SPEC} capHeightPx={px} />
                <CustomGlyphSvg spec={N02_SPEC} capHeightPx={px} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* I — Transparent Geometry */}
      <section id="view-i" className={styles.section} data-testid="view-i">
        <h2 className={styles.sectionTitle}>I — Transparent Geometry</h2>
        <p className={styles.note}>
          <code>A02</code> transparent counter (<code>evenodd</code>) and{" "}
          <code>K02</code> / <code>N02</code> negative space on Carbon (
          <code>#131414</code>), Raised Surface (<code>#343630</code>), and
          Diagnostic Slate (<code>#202B30</code>).
        </p>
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
                <CustomGlyphSvg spec={A02_SPEC} capHeightPx={80} />
                <CustomGlyphSvg spec={K02_SPEC} capHeightPx={80} />
                <CustomGlyphSvg spec={N02_SPEC} capHeightPx={80} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
