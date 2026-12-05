"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ReactiveEnvironment } from "@/components/environment/ReactiveEnvironment";
import { CombinedDeviceShowcase } from "@/components/preview/CombinedDeviceShowcase";
import { ProjectPreviewStage } from "@/components/preview/ProjectPreviewStage";
import type { ExhibitionId } from "@/lib/exhibitions";
import { getPreviewAsset, PROJECT_PREVIEW_CONFIGS } from "@/lib/preview-media";
import { WORK_PROJECTS } from "@/lib/work-projects";
import { resolveMotionMode, type MotionMode } from "@/motion/policy";
import styles from "./ProjectDetailPage.module.css";

interface ProjectDetailPageProps {
  projectId: ExhibitionId;
}

export function ProjectDetailPage({ projectId }: ProjectDetailPageProps) {
  const [motionMode, setMotionMode] = useState<MotionMode>("full");

  const project = WORK_PROJECTS[projectId];
  const previewConfig = PROJECT_PREVIEW_CONFIGS[projectId];
  const desktopAsset = getPreviewAsset(project.laptopAssetId);
  const mobileAsset = getPreviewAsset(project.mobileAssetId);

  const prevProject = project.prevProjectId
    ? WORK_PROJECTS[project.prevProjectId]
    : null;
  const nextProject = project.nextProjectId
    ? WORK_PROJECTS[project.nextProjectId]
    : null;

  useEffect(() => {
    const updateMode = () => {
      setMotionMode(
        resolveMotionMode({
          prefersReducedMotion: window.matchMedia(
            "(prefers-reduced-motion: reduce)"
          ).matches,
          viewportWidth: window.innerWidth,
          coarsePointer: window.matchMedia("(pointer: coarse)").matches,
        })
      );
    };
    updateMode();
    window.addEventListener("resize", updateMode, { passive: true });
    return () => window.removeEventListener("resize", updateMode);
  }, []);

  return (
    <div className={styles.pageRoot} data-work-project={project.id}>
      <ReactiveEnvironment mode={motionMode} />

      <main className={styles.mainContainer}>
        {/* Top Bar */}
        <nav className={styles.topNav} aria-label="Project page navigation">
          <Link
            href={`/prototype/hero#${project.id}`}
            className={styles.backLink}
          >
            ← Back to Selected Work
          </Link>

          <div className={styles.topActions}>
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className={styles.primaryLink}
            >
              Visit Site ↗
            </a>
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className={styles.secondaryLink}
            >
              GitHub Repository ↗
            </a>
          </div>
        </nav>

        {/* 1 & 2: Project Hero + Premium Overview Composition */}
        <header className={styles.heroGrid}>
          <div className={styles.heroMeta}>
            <div className={styles.eyebrowRow}>
              <img
                src={project.brandIconSrc}
                alt=""
                width={26}
                height={26}
                className={styles.brandIcon}
              />
              <span>
                {project.number} / {project.category}
              </span>
            </div>

            <h1 className={styles.title}>{project.title}</h1>
            <p className={styles.subtitle}>{project.subtitle}</p>

            <div className={styles.metaTable}>
              <div>
                <p className={styles.metaLabel}>Role</p>
                <p className={styles.metaValue}>{project.role}</p>
              </div>
              <div>
                <p className={styles.metaLabel}>Architecture Focus</p>
                <p className={styles.metaValue}>{project.accentNote}</p>
              </div>
            </div>

            <p className={styles.purpose}>{project.purpose}</p>
          </div>

          <CombinedDeviceShowcase
            desktopAsset={desktopAsset}
            mobileAsset={mobileAsset}
            devicePrefix={`work-${project.id}`}
          />
        </header>

        {/* 4: Complete Interactive Media Preview Experience (Reused PRT-B.2 Engine) */}
        <section
          className={styles.sectionBlock}
          aria-labelledby="preview-heading"
        >
          <p className={styles.sectionEyebrow}>Interactive Exhibition</p>
          <h2 id="preview-heading" className={styles.sectionHeading}>
            Product Surfaces &amp; Interface States
          </h2>
          <ProjectPreviewStage config={previewConfig} mode={motionMode} />
        </section>

        {/* 5 & 6: Core Features + Technology Stack */}
        <section
          className={styles.sectionBlock}
          aria-labelledby="features-heading"
        >
          <div className={styles.twoCol}>
            <div>
              <p className={styles.sectionEyebrow}>Capabilities</p>
              <h2 id="features-heading" className={styles.sectionHeading}>
                Core Features
              </h2>
              <ul className={styles.featureList}>
                {project.coreFeatures.map((feat) => (
                  <li key={feat}>{feat}</li>
                ))}
              </ul>
            </div>

            <div>
              <p className={styles.sectionEyebrow}>Infrastructure</p>
              <h2 className={styles.sectionHeading}>Technology Stack</h2>
              <div className={styles.stackRow}>
                {project.stack.map((tech) => (
                  <span key={tech} className={styles.stackTag}>
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 7: System Architecture Overview + PRT-B.4 Integration Slot */}
        <section
          className={styles.sectionBlock}
          aria-labelledby="architecture-heading"
        >
          <p className={styles.sectionEyebrow}>System Design</p>
          <h2 id="architecture-heading" className={styles.sectionHeading}>
            System Architecture Overview
          </h2>
          <p className={styles.archSummary}>{project.architectureSummary}</p>

          <div className={styles.archGrid}>
            {project.architectureNodes.map((node) => (
              <div key={node.layer} className={styles.archCard}>
                <p className={styles.archLayer}>{node.layer}</p>
                <p className={styles.archTech}>{node.technology}</p>
                <p className={styles.archBody}>{node.responsibility}</p>
              </div>
            ))}
          </div>

          <div className={styles.prtB4Slot} data-prt-b4-slot={project.id}>
            {project.architectureFlowBoundaryNote}
          </div>
        </section>

        {/* 8: Technical Decisions */}
        <section
          className={styles.sectionBlock}
          aria-labelledby="decisions-heading"
        >
          <p className={styles.sectionEyebrow}>Engineering Tradeoffs</p>
          <h2 id="decisions-heading" className={styles.sectionHeading}>
            Technical Decisions
          </h2>
          <div className={styles.cardGrid}>
            {project.technicalDecisions.map((item) => (
              <article key={item.title} className={styles.editorialCard}>
                <h3 className={styles.cardTitle}>{item.title}</h3>
                <p className={styles.cardBody}>{item.rationale}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 9: Challenges and Solutions */}
        <section
          className={styles.sectionBlock}
          aria-labelledby="challenges-heading"
        >
          <p className={styles.sectionEyebrow}>Problem Solving</p>
          <h2 id="challenges-heading" className={styles.sectionHeading}>
            Challenges &amp; Solutions
          </h2>
          <div className={styles.cardGrid}>
            {project.challengesAndSolutions.map((item) => (
              <article key={item.challenge} className={styles.editorialCard}>
                <p className={styles.challengeLabel}>Challenge</p>
                <p
                  className={styles.cardBody}
                  style={{ marginBottom: "0.9rem" }}
                >
                  {item.challenge}
                </p>
                <p className={styles.challengeLabel}>Resolution</p>
                <p className={styles.cardBody}>{item.solution}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 10: Verified Outcomes */}
        <section
          className={styles.sectionBlock}
          aria-labelledby="outcomes-heading"
        >
          <p className={styles.sectionEyebrow}>Evidence</p>
          <h2 id="outcomes-heading" className={styles.sectionHeading}>
            Verified Implementation Results
          </h2>
          <ul className={styles.featureList}>
            {project.verifiedOutcomes.map((outcome) => (
              <li key={outcome}>{outcome}</li>
            ))}
          </ul>
        </section>

        {/* 13 & 14: Bottom Navigation */}
        <footer className={styles.bottomNav}>
          <Link
            href={`/prototype/hero#${project.id}`}
            className={styles.backLink}
          >
            ← Back to Selected Work
          </Link>

          <div className={styles.pagerGroup}>
            {prevProject ? (
              <Link
                href={`/work/${prevProject.id}`}
                className={styles.secondaryLink}
              >
                ← Previous: {prevProject.title}
              </Link>
            ) : null}
            {nextProject ? (
              <Link
                href={`/work/${nextProject.id}`}
                className={styles.primaryLink}
              >
                Next: {nextProject.title} →
              </Link>
            ) : null}
          </div>
        </footer>
      </main>
    </div>
  );
}
