import type { Metadata } from "next";
import { M02_SOURCE } from "@/lib/m02-geometry";
import {
  FM01_DEFAULT,
  FM02_DEFAULT,
  FOUR_CANDIDATE_COMPOSITIONS,
  RUX_VIEWPORT_MATRIX,
  WM04_I01,
  WM04_PAIR_ANALYSIS,
  WORDMARK_SPECIMENS,
  buildFoldedWordmark,
  calculateRenderedCapHeight,
  getAvailableContentWidth,
} from "@/lib/wordmark";
import { WordmarkSpecimen } from "@/components/prototype/WordmarkSpecimen";
import { ResponsiveWordmark } from "@/components/prototype/ResponsiveWordmark";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "PRT-01D / Optical Spacing & Responsive Wordmark Laboratory",
  description:
    "Development-only optical kerning and responsive horizontal/folded wordmark laboratory.",
  robots: {
    index: false,
    follow: false,
  },
};

const EQUAL_WIDTH_PX = 960;
const FOLDED_LINE_GAPS = [18, 26, 34] as const;

export default function WordmarkRefinementPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.kicker}>
          PRT-01D / Optical Spacing &amp; Responsive Laboratory (noindex —
          exclude from production release)
        </p>
        <h1 className={styles.title}>
          Optical Spacing &amp; Responsive Composition
        </h1>
        <p className={styles.subtitle}>
          Pair-specific kerning (<code>WM04</code>, total width{" "}
          <code>{WM04_I01.totalWidth}</code>), optical alignment, horizontal
          scaling, and folded mobile layouts (<code>FM01</code> /{" "}
          <code>FM02</code>).
        </p>
      </header>

      <nav className={styles.toc} aria-label="Refinement laboratory views">
        <a href="#view-a">A. Reference</a>
        <a href="#view-b">B. WM04</a>
        <a href="#view-c">C. Equal Height</a>
        <a href="#view-d">D. Equal Width</a>
        <a href="#view-e">E. Pair Analysis</a>
        <a href="#view-f">F. Alignment</a>
        <a href="#view-g">G. Responsive Horizontal</a>
        <a href="#view-h">H. Folded FM01/FM02</a>
        <a href="#view-i">I. Mobile Selection</a>
        <a href="#view-j">J. Final Static</a>
      </nav>

      {/* A — Approved Construction Reference */}
      <section id="view-a" className={styles.section} data-testid="view-a">
        <h2 className={styles.sectionTitle}>
          A — Approved Construction Reference (M02, WM01, WM02, WM03)
        </h2>
        <div className={styles.stack}>
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Original M02</h3>
            <svg
              viewBox={M02_SOURCE.viewBox}
              className={styles.m02Ref}
              role="img"
              aria-label="Original M02"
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
          </div>
          {[
            WORDMARK_SPECIMENS[0],
            WORDMARK_SPECIMENS[2],
            WORDMARK_SPECIMENS[4],
          ].map((spec) => (
            <div key={spec.id} className={styles.card}>
              <h3 className={styles.cardTitle}>
                {spec.title} (width {spec.totalWidth})
              </h3>
              <ResponsiveWordmark
                composition={spec}
                className={styles.fluidSvg}
              />
            </div>
          ))}
        </div>
      </section>

      {/* B — WM04 Optical Monumental */}
      <section id="view-b" className={styles.section} data-testid="view-b">
        <h2 className={styles.sectionTitle}>B — WM04 Optical Monumental</h2>
        <p className={styles.note}>
          Pair-refined composition:{" "}
          <code>totalWidth = {WM04_I01.totalWidth}</code>,{" "}
          <code>HARDIK = {WM04_I01.firstNameWidth}</code>,{" "}
          <code>RANA = {WM04_I01.surnameWidth}</code>, word gap <code>43</code>.
        </p>
        <div className={styles.heroStage}>
          <ResponsiveWordmark
            composition={WM04_I01}
            className={styles.fluidSvg}
          />
        </div>
      </section>

      {/* C — Composition Comparison (Equal Cap Height) */}
      <section id="view-c" className={styles.section} data-testid="view-c">
        <h2 className={styles.sectionTitle}>
          C — Four-Candidate Comparison (Equal 56px Cap Height — Diagnostic
          Scroll)
        </h2>
        <div className={styles.stack}>
          {FOUR_CANDIDATE_COMPOSITIONS.map((spec) => (
            <div key={spec.id} className={styles.card}>
              <p className={styles.meta}>
                <strong>{spec.id}</strong> | total {spec.totalWidth} | HARDIK{" "}
                {spec.firstNameWidth} | RANA {spec.surnameWidth} | wordGap{" "}
                {spec.wordGap}
              </p>
              <div className={styles.diagnosticScroll}>
                <WordmarkSpecimen
                  composition={spec}
                  capHeightPx={56}
                  className={styles.fixedSvg}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* D — Equal-Width Comparison */}
      <section id="view-d" className={styles.section} data-testid="view-d">
        <h2 className={styles.sectionTitle}>
          D — Equal-Width Comparison ({EQUAL_WIDTH_PX}px Reference — Diagnostic
          Scroll)
        </h2>
        <div className={styles.stack}>
          {FOUR_CANDIDATE_COMPOSITIONS.map((spec) => {
            const capPx = calculateRenderedCapHeight(
              EQUAL_WIDTH_PX,
              spec.totalWidth
            ).toFixed(1);
            return (
              <div key={spec.id} className={styles.card}>
                <p className={styles.meta}>
                  <strong>{spec.id}</strong> ({spec.totalWidth}u) →{" "}
                  <strong>{capPx}px</strong> cap height at {EQUAL_WIDTH_PX}px
                </p>
                <div className={styles.diagnosticScroll}>
                  <WordmarkSpecimen
                    composition={spec}
                    widthPx={EQUAL_WIDTH_PX}
                    className={styles.fixedSvg}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* E — Pair-by-Pair Optical Analysis */}
      <section id="view-e" className={styles.section} data-testid="view-e">
        <h2 className={styles.sectionTitle}>
          E — Pair-by-Pair Optical Analysis
        </h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Pair</th>
                <th>WM01</th>
                <th>WM02</th>
                <th>WM03</th>
                <th>WM04 Init</th>
                <th>WM04 Refined</th>
                <th>Optical Justification</th>
              </tr>
            </thead>
            <tbody>
              {WM04_PAIR_ANALYSIS.map((row) => (
                <tr key={row.pair}>
                  <td>
                    <code>{row.pair}</code>
                  </td>
                  <td>{row.wm01Gap}</td>
                  <td>{row.wm02Gap}</td>
                  <td>{row.wm03Gap}</td>
                  <td>{row.wm04InitialGap}</td>
                  <td>
                    <strong>{row.wm04RefinedGap}</strong>
                  </td>
                  <td>{row.justification}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={styles.heroStage} style={{ marginTop: "1rem" }}>
          <WordmarkSpecimen
            composition={WM04_I01}
            showConstructionOverlay
            className={styles.fluidSvg}
          />
        </div>
      </section>

      {/* F — Optical Alignment */}
      <section id="view-f" className={styles.section} data-testid="view-f">
        <h2 className={styles.sectionTitle}>F — Optical Alignment</h2>
        <p className={styles.note}>
          Geometric center (<code>0%</code>) vs subtle optical shift (
          <code>-0.4%</code>) compensating for left-heavy <code>H01</code>{" "}
          (solid Brass crossbar) and open right-side <code>A02</code> slope.
        </p>
        <div className={styles.stack}>
          <div className={styles.alignStage}>
            <span className={styles.alignLabel}>Geometric Center (0%)</span>
            <div className={styles.centerGuide} aria-hidden="true" />
            <ResponsiveWordmark
              composition={WM04_I01}
              className={styles.fluidSvg}
              opticalOffsetPercent={0}
            />
          </div>
          <div className={styles.alignStage}>
            <span className={styles.alignLabel}>Optical Shift (-0.4%)</span>
            <div className={styles.centerGuide} aria-hidden="true" />
            <ResponsiveWordmark
              composition={WM04_I01}
              className={styles.fluidSvg}
              opticalOffsetPercent={-0.4}
            />
          </div>
        </div>
      </section>

      {/* G — Responsive Horizontal Composition */}
      <section id="view-g" className={styles.section} data-testid="view-g">
        <h2 className={styles.sectionTitle}>
          G — Responsive Horizontal Composition (Fluid Live Specimen)
        </h2>
        <p className={styles.note}>
          Live fluid horizontal <code>WM04-I01</code> adapting cleanly inside
          the page&apos;s approved content margins with zero clipping or scroll.
        </p>
        <div
          className={styles.heroStage}
          data-testid="responsive-horizontal-live"
        >
          <ResponsiveWordmark
            composition={WM04_I01}
            className={styles.fluidSvg}
          />
        </div>
        <div className={styles.tableWrap} style={{ marginTop: "1rem" }}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Viewport</th>
                <th>Category</th>
                <th>Margin / Side</th>
                <th>Content Width</th>
                <th>WM04 Horiz. Cap (px)</th>
                <th>Folded 540u Cap (px)</th>
              </tr>
            </thead>
            <tbody>
              {RUX_VIEWPORT_MATRIX.map((vp) => {
                const cw = getAvailableContentWidth(vp);
                const hCap = calculateRenderedCapHeight(
                  cw,
                  WM04_I01.totalWidth
                ).toFixed(1);
                const fCap = calculateRenderedCapHeight(
                  cw,
                  FM01_DEFAULT.totalWidth
                ).toFixed(1);
                return (
                  <tr key={vp.width}>
                    <td>
                      {vp.width}×{vp.height}
                    </td>
                    <td>{vp.category}</td>
                    <td>{vp.marginPerSide}px</td>
                    <td>{cw}px</td>
                    <td>{hCap}px</td>
                    <td>{fCap}px</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* H — Folded Composition (FM01 vs FM02) */}
      <section id="view-h" className={styles.section} data-testid="view-h">
        <h2 className={styles.sectionTitle}>
          H — Folded Composition (FM01 vs FM02)
        </h2>
        <div className={styles.twoCol}>
          {[FM01_DEFAULT, FM02_DEFAULT].map((folded) => (
            <div key={folded.id} className={styles.card}>
              <h3 className={styles.cardTitle}>{folded.title}</h3>
              <p className={styles.meta}>
                lineGap {folded.lineGap}u | viewBox {folded.viewBox}
              </p>
              <div className={styles.foldedBox}>
                <ResponsiveWordmark
                  composition={folded}
                  className={styles.fluidSvg}
                />
              </div>
            </div>
          ))}
        </div>
        <div className={styles.threeCol} style={{ marginTop: "1rem" }}>
          {FOLDED_LINE_GAPS.map((gap) => {
            const fm = buildFoldedWordmark({ direction: "FM01", lineGap: gap });
            return (
              <div key={gap} className={styles.card}>
                <h3 className={styles.cardTitle}>FM01 lineGap={gap}</h3>
                <div className={styles.foldedBox}>
                  <ResponsiveWordmark
                    composition={fm}
                    className={styles.fluidSvg}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* I — Mobile Layout Selection */}
      <section id="view-i" className={styles.section} data-testid="view-i">
        <h2 className={styles.sectionTitle}>
          I — Mobile Layout Selection (320px, 390px, 430px Content Widths)
        </h2>
        <p className={styles.note}>
          Policy: Folded (<code>FM01</code>/<code>FM02</code>) when available
          width &lt; <code>560px</code> (achieves <code>61.9–83.8px</code> cap
          height within RUX-1.0 <code>64–84px</code> target); Horizontal (
          <code>WM04</code>) when available width &ge; <code>560px</code>.
        </p>
        <div className={styles.threeCol}>
          {[
            { vp: 320, cw: 288 },
            { vp: 390, cw: 350 },
            { vp: 430, cw: 390 },
          ].map((m) => (
            <div key={m.vp} className={styles.card}>
              <h3 className={styles.cardTitle}>
                {m.vp}px VP ({m.cw}px content)
              </h3>
              <p className={styles.meta}>
                Horiz cap:{" "}
                {calculateRenderedCapHeight(m.cw, WM04_I01.totalWidth).toFixed(
                  1
                )}
                px | Folded cap:{" "}
                {calculateRenderedCapHeight(
                  m.cw,
                  FM01_DEFAULT.totalWidth
                ).toFixed(1)}
                px
              </p>
              <div
                className={styles.mobileSim}
                style={{ maxWidth: `${m.cw}px` }}
              >
                <ResponsiveWordmark
                  composition={WM04_I01}
                  className={styles.fluidSvg}
                />
                <div style={{ marginTop: "1rem" }}>
                  <ResponsiveWordmark
                    composition={FM01_DEFAULT}
                    className={styles.fluidSvg}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* J — Final Static Candidate */}
      <section id="view-j" className={styles.section} data-testid="view-j">
        <h2 className={styles.sectionTitle}>
          J — Final Static Identity Candidate (Clean)
        </h2>
        <div className={styles.heroStage} data-testid="final-static-candidate">
          <div className={styles.desktopOnly}>
            <ResponsiveWordmark
              composition={WM04_I01}
              className={styles.fluidSvg}
            />
          </div>
          <div className={styles.mobileOnly}>
            <ResponsiveWordmark
              composition={FM01_DEFAULT}
              className={styles.fluidSvg}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
