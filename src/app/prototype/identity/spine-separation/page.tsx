import type { Metadata } from "next";
import { M02_SOURCE } from "@/lib/m02-geometry";
import { H01_SPEC, R01_SPEC, R02_SPEC } from "@/lib/hr-glyphs";
import {
  R01_NORMALIZED_OUTER,
  SPINE_STATES,
  buildInterpolatedROuterPath,
} from "@/lib/spine-separation";
import { SpineSeparationLab } from "@/components/prototype/SpineSeparationLab";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "PRT-01E.2 / Shared Spine Separation & R01-to-R02 Laboratory",
  description:
    "Development-only isolated GSAP motion laboratory for M02 spine separation and R01-to-R02 refinement.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function SpineSeparationPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.kicker}>
          PRT-01E.2 / Motion Identity Laboratory (noindex — exclude from
          production release)
        </p>
        <h1 className={styles.title}>
          Shared Spine Separation &amp; R01-to-R02 Interpolation
        </h1>
        <p className={styles.subtitle}>
          Isolated comparison of <code>MOTEXP-01</code> (controlled coordinate),{" "}
          <code>MOTEXP-02</code> (<code>MorphSVGPlugin</code>), and{" "}
          <code>MOTEXP-03</code> (hybrid GSAP) across states <code>S0</code>,{" "}
          <code>S1</code>, and <code>S2</code>.
        </p>
      </header>

      <nav className={styles.toc} aria-label="Motion laboratory views">
        <a href="#view-a">A. Rest Reference</a>
        <a href="#view-bcd">B/C/D/E/I. Live Lab</a>
        <a href="#view-f">F. Spine Detail</a>
        <a href="#view-g">G. R Refinement</a>
        <a href="#view-h">H. Brass &amp; Counter</a>
      </nav>

      {/* A — Authoritative Rest Reference */}
      <section id="view-a" className={styles.section} data-testid="view-a">
        <h2 className={styles.sectionTitle}>
          A — Authoritative Rest Reference (S0 vs S1 vs S2)
        </h2>
        <div className={styles.threeCol}>
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>S0 — Original M02</h3>
            <div className={styles.canvasBox}>
              <svg viewBox={M02_SOURCE.viewBox} className={styles.smallSvg}>
                <path d={M02_SOURCE.outerPath} fill={M02_SOURCE.fills.ivory} />
                <path
                  d={M02_SOURCE.counterPath}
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
          </div>
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>S1 — Fused DEC-01 (73 / 134)</h3>
            <div className={styles.canvasBox}>
              <svg viewBox={M02_SOURCE.viewBox} className={styles.smallSvg}>
                <g transform="translate(73, 37)">
                  <path d={H01_SPEC.ivoryPath} fill={M02_SOURCE.fills.ivory} />
                  <rect
                    x={H01_SPEC.crossbar.x}
                    y={H01_SPEC.crossbar.y}
                    width={H01_SPEC.crossbar.width}
                    height={H01_SPEC.crossbar.height}
                    fill={M02_SOURCE.fills.brass}
                  />
                </g>
                <g transform="translate(134, 37)">
                  <path
                    d={R01_NORMALIZED_OUTER}
                    fill={M02_SOURCE.fills.ivory}
                  />
                  <path
                    d={R01_SPEC.counterPathCW}
                    fill={M02_SOURCE.fills.canvas}
                  />
                </g>
              </svg>
            </div>
          </div>
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>
              S2 — Separated ({SPINE_STATES.S2.hX} / {SPINE_STATES.S2.rX})
            </h3>
            <div className={styles.canvasBox}>
              <svg viewBox={M02_SOURCE.viewBox} className={styles.smallSvg}>
                <g transform={`translate(${SPINE_STATES.S2.hX}, 37)`}>
                  <path d={H01_SPEC.ivoryPath} fill={M02_SOURCE.fills.ivory} />
                  <rect
                    x={H01_SPEC.crossbar.x}
                    y={H01_SPEC.crossbar.y}
                    width={H01_SPEC.crossbar.width}
                    height={H01_SPEC.crossbar.height}
                    fill={M02_SOURCE.fills.brass}
                  />
                </g>
                <g transform={`translate(${SPINE_STATES.S2.rX}, 37)`}>
                  <path d={R02_SPEC.outerPath} fill={M02_SOURCE.fills.ivory} />
                  <path
                    d={R02_SPEC.counterPathCW}
                    fill={M02_SOURCE.fills.canvas}
                  />
                </g>
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* B/C/D/E/I — Live Interactive GSAP Laboratory */}
      <section id="view-bcd" className={styles.section} data-testid="view-bcd">
        <h2 className={styles.sectionTitle}>
          B / C / D / E / I — Interactive Motion &amp; Handoff Laboratory
        </h2>
        <SpineSeparationLab />
      </section>

      {/* F — Shared Spine Detail */}
      <section id="view-f" className={styles.section} data-testid="view-f">
        <h2 className={styles.sectionTitle}>
          F — Shared Spine Detail (0%, 25%, 50%, 100%)
        </h2>
        <div className={styles.fourCol}>
          {[0, 0.25, 0.5, 1].map((p) => {
            const hX = 73 - 29 * p;
            const rX = 134 + 29 * p;
            return (
              <div key={p} className={styles.card}>
                <h3 className={styles.cardTitle}>{Math.round(p * 100)}%</h3>
                <div className={styles.canvasBox}>
                  <svg viewBox="110 30 90 130" className={styles.smallSvg}>
                    <g transform={`translate(${hX}, 37)`}>
                      <path
                        d={H01_SPEC.ivoryPath}
                        fill="#9BB68B"
                        fillOpacity="0.55"
                      />
                    </g>
                    <g transform={`translate(${rX}, 37)`}>
                      <path
                        d={buildInterpolatedROuterPath(p)}
                        fill="#9DBAC7"
                        fillOpacity="0.55"
                      />
                    </g>
                  </svg>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* G — R Refinement Detail (31 -> 22) */}
      <section id="view-g" className={styles.section} data-testid="view-g">
        <h2 className={styles.sectionTitle}>
          G — R Lower-Stem Refinement (x: 31 → 22)
        </h2>
        <div className={styles.fourCol}>
          {[0, 0.33, 0.67, 1].map((rP) => (
            <div key={rP} className={styles.card}>
              <h3 className={styles.cardTitle}>
                rProgress {Math.round(rP * 100)}%
              </h3>
              <div className={styles.canvasBox}>
                <svg viewBox="0 50 60 70" className={styles.smallSvg}>
                  <path
                    d={buildInterpolatedROuterPath(rP)}
                    fill={M02_SOURCE.fills.ivory}
                  />
                  <line
                    x1="22"
                    y1="55"
                    x2="22"
                    y2="118"
                    stroke="#C7A66B"
                    strokeWidth="0.7"
                    strokeDasharray="2 2"
                  />
                </svg>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* H — Counter & Brass Continuity */}
      <section id="view-h" className={styles.section} data-testid="view-h">
        <h2 className={styles.sectionTitle}>
          H — Brass Crossbar &amp; Counter Continuity
        </h2>
        <p className={styles.note}>
          Brass crossbar remains locked to <code>H-01</code> at local{" "}
          <code>(22, 46, 39x22)</code>; R counter remains locked to{" "}
          <code>R-02</code> without scale or winding changes.
        </p>
      </section>
    </div>
  );
}
