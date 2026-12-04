"use client";

import { useRef } from "react";
import {
  HERO_WORDMARK_FOLDED,
  HERO_WORDMARK_HORIZONTAL,
} from "@/lib/hero-identity";
import type { MotionMode } from "@/motion/policy";
import { HeroActions } from "./HeroActions";
import { HeroHeader } from "./HeroHeader";
import {
  HeroMotionController,
  type HeroMotionStateReport,
} from "./HeroMotionController";
import { HeroPortrait } from "./HeroPortrait";
import { HeroProjectIndex } from "./HeroProjectIndex";
import { HeroTypography } from "./HeroTypography";
import { IdentityWordmark } from "./IdentityWordmark";
import styles from "./HeroSection.module.css";

interface HeroSectionProps {
  forcedMode?: MotionMode | "auto";
  replayTrigger?: number;
  scrubProgress?: number | null;
  onMotionStateChange?: (report: HeroMotionStateReport) => void;
}

const PREPAINT_INTRO_GUARD = `(function(){try{if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;if(window.location.hash&&window.location.hash.length>1)return;if(window.sessionStorage.getItem("hr-portfolio-hero-intro-seen")==="1")return;document.documentElement.setAttribute("data-hero-intro-pending","true");}catch(e){}})();`;

/**
 * Complete Industrial Cinema Hero (PRT-A).
 * Renders accessible static fallback immediately, enhanced by HeroMotionController.
 */
export function HeroSection({
  forcedMode = "auto",
  replayTrigger = 0,
  scrubProgress = null,
  onMotionStateChange,
}: HeroSectionProps) {
  const scopeRef = useRef<HTMLElement>(null);

  return (
    <section
      id="top"
      ref={scopeRef}
      className={styles.heroRoot}
      aria-label="Hardik Rana — Full-Stack Developer"
    >
      <script dangerouslySetInnerHTML={{ __html: PREPAINT_INTRO_GUARD }} />
      <HeroMotionController
        scopeRef={scopeRef}
        forcedMode={forcedMode}
        replayTrigger={replayTrigger}
        scrubProgress={scrubProgress}
        onStateChange={onMotionStateChange}
      />

      <HeroHeader
        className={styles.header}
        innerClassName={styles.headerInner}
        brandClassName={styles.brandLink}
        navClassName={styles.desktopNav}
        navLinkClassName={styles.navLink}
        resumeClassName={styles.resumeLink}
        menuButtonClassName={styles.menuButton}
        drawerClassName={styles.mobileDrawer}
        drawerLinkClassName={styles.drawerLink}
      />

      <div className={styles.stage}>
        <div className={styles.visualComposite}>
          <HeroPortrait
            frameClassName={styles.portraitFrame}
            apertureClassName={styles.portraitAperture}
            imageClassName={styles.portraitImg}
          />

          <div className={styles.wordmarkSlot}>
            <IdentityWordmark
              model={HERO_WORDMARK_HORIZONTAL}
              className={styles.wordmarkHorizontal}
            />
            <IdentityWordmark
              model={HERO_WORDMARK_FOLDED}
              className={styles.wordmarkFolded}
            />
          </div>
        </div>

        <div className={styles.editorialBand}>
          <div className={styles.leftColumn}>
            <HeroTypography
              className={styles.supportBlock}
              roleClassName={styles.roleLine}
              metaClassName={styles.metaLine}
              statementClassName={styles.statement}
            />
            <HeroActions
              className={styles.actionsRow}
              primaryClassName={styles.primaryAction}
              secondaryClassName={styles.secondaryAction}
            />
          </div>

          <HeroProjectIndex
            className={styles.projectIndex}
            headingClassName={styles.indexHeading}
            listClassName={styles.indexList}
            itemClassName={styles.indexItem}
            indexClassName={styles.indexNumber}
            titleClassName={styles.indexTitle}
            disciplineClassName={styles.indexDiscipline}
          />
        </div>
      </div>
    </section>
  );
}
