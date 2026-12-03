import type { Metadata } from "next";
import { M02_SOURCE } from "@/lib/m02-geometry";
import { H01_SPEC, R02_SPEC } from "@/lib/hr-glyphs";
import { A02_SPEC, K02_SPEC, N02_SPEC } from "@/lib/akn-glyphs";
import { D02_SPEC, I01_SPEC, I02_SPEC } from "@/lib/di-glyphs";
import { WORDMARK_SPECIMENS, buildWordmarkComposition } from "@/lib/wordmark";
import { WordmarkSpecimen } from "@/components/prototype/WordmarkSpecimen";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "PRT-01C / HARDIK RANA Wordmark Construction Laboratory",
  description:
    "Development-only static wordmark construction and composition comparison.",
  robots: {
    index: false,
    follow: false,
  },
};

const WM01_I01 = WORDMARK_SPECIMENS[0];
const WM01_I02 = WORDMARK_SPECIMENS[1];
const EQUAL_WIDTH_PX = 960;
const SCALE_WIDTHS = [320, 480, 768, 1024, 1440] as const;

export default function WordmarkLaboratoryPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.kicker}>
          PRT-01C / Development-Only Wordmark Laboratory (noindex — exclude from
          production release)
        </p>
        <h1 className={styles.title}>HARDIK RANA — Complete Wordmark</h1>
        <p className={styles.subtitle}>
          Ten independently addressable vector instances (<code>H-01</code>{" "}
          through <code>A-03</code>) at <code>116</code>-unit cap height with
          genuine transparent counters and preserved <code>H01</code> Brass
          crossbar.
        </p>
      </header>

      <nav className={styles.toc} aria-label="Wordmark laboratory views">
        <a href="#view-a">A. Reference</a>
        <a href="#view-b">B. WM01-I01</a>
        <a href="#view-c">C. Equal Cap Height</a>
        <a href="#view-d">D. Equal Width</a>
        <a href="#view-e">E. I01 vs I02</a>
        <a href="#view-f">F. Construction</a>
        <a href="#view-g">G. Scale</a>
        <a href="#view-h">H. Continuity</a>
        <a href="#view-i">I. Transparency</a>
      </nav>

      {/* A — Original Identity Reference */}
      <section id="view-a" className={styles.section} data-testid="view-a">
        <h2 className={styles.sectionTitle}>
          A — Original Identity Reference &amp; Glyph Inventory
        </h2>
        <div className={styles.canvasBox}>
          <div className={styles.refRow}>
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
            <div className={styles.inventoryRow}>
              {[
                {
                  id: "H01",
                  w: H01_SPEC.width,
                  p: H01_SPEC.ivoryPath,
                  c: false,
                  bar: H01_SPEC.crossbar,
                },
                { id: "A02", w: A02_SPEC.width, p: A02_SPEC.path, c: true },
                {
                  id: "R02",
                  w: R02_SPEC.width,
                  p: R02_SPEC.compoundPath,
                  c: true,
                },
                { id: "D02", w: D02_SPEC.width, p: D02_SPEC.path, c: true },
                { id: "I01", w: I01_SPEC.width, p: I01_SPEC.path, c: false },
                { id: "I02", w: I02_SPEC.width, p: I02_SPEC.path, c: false },
                { id: "K02", w: K02_SPEC.width, p: K02_SPEC.path, c: false },
                { id: "N02", w: N02_SPEC.width, p: N02_SPEC.path, c: false },
              ].map((g) => (
                <svg
                  key={g.id}
                  viewBox={`0 0 ${g.w} 116`}
                  style={{ height: "64px", width: `${(g.w / 116) * 64}px` }}
                  role="img"
                  aria-label={g.id}
                >
                  <path
                    d={g.p}
                    fill={M02_SOURCE.fills.ivory}
                    fillRule={g.c ? "evenodd" : undefined}
                  />
                  {g.bar ? (
                    <rect
                      x={g.bar.x}
                      y={g.bar.y}
                      width={g.bar.width}
                      height={g.bar.height}
                      fill={M02_SOURCE.fills.brass}
                    />
                  ) : null}
                </svg>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* B — First Complete Wordmark (WM01-I01) */}
      <section id="view-b" className={styles.section} data-testid="view-b">
        <h2 className={styles.sectionTitle}>
          B — First Complete Wordmark (WM01-I01)
        </h2>
        <p className={styles.note}>
          Letter gap <code>14</code>, word gap <code>40</code>, total ink{" "}
          <code>{WM01_I01.totalInkWidth}</code>, total width{" "}
          <code>{WM01_I01.totalWidth}</code>.
        </p>
        <div className={styles.heroCanvas}>
          <WordmarkSpecimen
            composition={WM01_I01}
            className={styles.fluidWordmark}
          />
        </div>
      </section>

      {/* C — Composition Comparison (Equal Cap Height 64px) */}
      <section id="view-c" className={styles.section} data-testid="view-c">
        <h2 className={styles.sectionTitle}>
          C — Composition Comparison (Equal 64px Cap Height)
        </h2>
        <div className={styles.specimenList}>
          {WORDMARK_SPECIMENS.map((spec) => (
            <div key={spec.id} className={styles.specimenCard}>
              <div className={styles.cardHeader}>
                <span className={styles.cardTitle}>
                  {spec.title} ({spec.iVariant})
                </span>
                <span className={styles.meta}>
                  gap {spec.letterGap}/{spec.wordGap} | ink {spec.totalInkWidth}{" "}
                  | total {spec.totalWidth} | HARDIK {spec.firstNameWidth} vs
                  RANA {spec.surnameWidth}
                </span>
              </div>
              <div className={styles.scrollStage}>
                <WordmarkSpecimen
                  composition={spec}
                  capHeightPx={64}
                  className={styles.fixedWordmark}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* D — Equal-Width Comparison */}
      <section id="view-d" className={styles.section} data-testid="view-d">
        <h2 className={styles.sectionTitle}>
          D — Equal-Width Comparison ({EQUAL_WIDTH_PX}px Container)
        </h2>
        <p className={styles.note}>
          Fitting each direction to an identical horizontal budget shows the
          resulting cap-height advantage of tighter spacing.
        </p>
        <div className={styles.specimenList}>
          {WORDMARK_SPECIMENS.filter((s) => s.iVariant === "I01").map(
            (spec) => {
              const capPx = (
                (EQUAL_WIDTH_PX * spec.capHeight) /
                spec.totalWidth
              ).toFixed(1);
              return (
                <div key={spec.id} className={styles.specimenCard}>
                  <div className={styles.cardHeader}>
                    <span className={styles.cardTitle}>{spec.id}</span>
                    <span className={styles.meta}>
                      At {EQUAL_WIDTH_PX}px width → cap height{" "}
                      <strong>{capPx}px</strong>
                    </span>
                  </div>
                  <div className={styles.scrollStage}>
                    <WordmarkSpecimen
                      composition={spec}
                      widthPx={EQUAL_WIDTH_PX}
                      className={styles.fixedWordmark}
                    />
                  </div>
                </div>
              );
            }
          )}
        </div>
      </section>

      {/* E — I Variant Evaluation */}
      <section id="view-e" className={styles.section} data-testid="view-e">
        <h2 className={styles.sectionTitle}>E — I01 vs I02 Evaluation</h2>
        <div className={styles.twoCol}>
          {[WM01_I01, WM01_I02].map((spec) => (
            <div key={spec.id} className={styles.specimenCard}>
              <h3 className={styles.cardTitle}>
                {spec.id} (HARDIK width: {spec.firstNameWidth})
              </h3>
              <div className={styles.scrollStage}>
                <WordmarkSpecimen
                  composition={spec}
                  capHeightPx={48}
                  className={styles.fixedWordmark}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* F — Construction Geometry */}
      <section id="view-f" className={styles.section} data-testid="view-f">
        <h2 className={styles.sectionTitle}>
          F — Construction Geometry (WM01-I01)
        </h2>
        <div className={styles.heroCanvas}>
          <WordmarkSpecimen
            composition={WM01_I01}
            showConstructionOverlay
            className={styles.fluidWordmark}
          />
        </div>
      </section>

      {/* G — Scale and Legibility */}
      <section id="view-g" className={styles.section} data-testid="view-g">
        <h2 className={styles.sectionTitle}>
          G — Scale and Legibility (WM01-I01)
        </h2>
        <div className={styles.specimenList}>
          {SCALE_WIDTHS.map((w) => {
            const capPx = (
              (w * WM01_I01.capHeight) /
              WM01_I01.totalWidth
            ).toFixed(1);
            return (
              <div key={w} className={styles.specimenCard}>
                <p className={styles.meta}>
                  Container {w}px → cap height {capPx}px
                </p>
                <div className={styles.scrollStage}>
                  <WordmarkSpecimen
                    composition={WM01_I01}
                    widthPx={w}
                    className={styles.fixedWordmark}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* H — Identity Continuity */}
      <section id="view-h" className={styles.section} data-testid="view-h">
        <h2 className={styles.sectionTitle}>
          H — Identity Continuity (Persistent M02 Anchors: H-01 &amp; R-02)
        </h2>
        <p className={styles.note}>
          <code>H-01</code> (first H with Brass crossbar) and <code>R-02</code>{" "}
          (surname R) highlighted as persistent identity anchors.
        </p>
        <div className={styles.heroCanvas}>
          <WordmarkSpecimen
            composition={buildWordmarkComposition({
              direction: "WM01",
              title: "Anchor Continuity",
              iVariant: "I01",
              letterGap: 14,
              wordGap: 40,
            })}
            highlightAnchors
            className={styles.fluidWordmark}
          />
        </div>
      </section>

      {/* I — Transparent Geometry */}
      <section id="view-i" className={styles.section} data-testid="view-i">
        <h2 className={styles.sectionTitle}>I — Transparent Geometry</h2>
        <div className={styles.specimenList}>
          {[
            { name: "Carbon (#131414)", bg: "#131414" },
            { name: "Raised Surface (#343630)", bg: "#343630" },
            { name: "Diagnostic Slate (#202B30)", bg: "#202B30" },
          ].map((surface) => (
            <div key={surface.name} className={styles.specimenCard}>
              <h3 className={styles.cardTitle}>{surface.name}</h3>
              <div
                className={styles.surfaceStage}
                style={{ backgroundColor: surface.bg }}
              >
                <WordmarkSpecimen
                  composition={WM01_I01}
                  className={styles.fluidWordmark}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
