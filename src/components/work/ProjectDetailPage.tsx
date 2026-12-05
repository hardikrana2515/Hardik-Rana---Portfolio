"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ReactiveEnvironment } from "@/components/environment/ReactiveEnvironment";
import { CombinedDeviceShowcase } from "@/components/preview/CombinedDeviceShowcase";
import { ProjectPreviewStage } from "@/components/preview/ProjectPreviewStage";
import type { ExhibitionId } from "@/lib/exhibitions";
import { getPreviewAsset, PROJECT_PREVIEW_CONFIGS } from "@/lib/preview-media";
import { WORK_PROJECTS } from "@/lib/work-projects";
import { resolveMotionMode, type MotionMode } from "@/motion/policy";
import { ensureScrollTriggerRegistered, gsap } from "@/motion/scroll-trigger";
import styles from "./ProjectDetailPage.module.css";

const EngineeringExplorer = dynamic(
  () =>
    import("@/components/explorer/EngineeringExplorer").then(
      (mod) => mod.EngineeringExplorer
    ),
  { ssr: false }
);

interface ProjectDetailPageProps {
  projectId: ExhibitionId;
}

export function ProjectDetailPage({ projectId }: ProjectDetailPageProps) {
  const [motionMode, setMotionMode] = useState<MotionMode>("full");
  const rootRef = useRef<HTMLDivElement>(null);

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

  // Editorial opening & scroll-driven GSAP choreography for every section
  useEffect(() => {
    const root = rootRef.current;
    if (!root || motionMode === "reduced") return;

    ensureScrollTriggerRegistered();

    const isAdaptive = motionMode === "adaptive";
    const dur = isAdaptive ? 0.45 : 0.72;
    const dist = isAdaptive ? 22 : 48;

    const ctx = gsap.context(() => {
      const topNav = root.querySelector('[data-work-reveal="topnav"]');
      const titleEl = root.querySelector('[data-work-reveal="title"]');
      const heroMetaItems = root.querySelectorAll(
        '[data-work-reveal="hero-meta"]'
      );
      const devicesEl = root.querySelector('[data-work-reveal="devices"]');

      if (topNav) {
        gsap.fromTo(
          topNav,
          { y: -16 },
          { y: 0, duration: dur * 0.75, ease: "power3.out" }
        );
      }

      if (titleEl) {
        gsap.fromTo(
          titleEl,
          { y: "108%" },
          { y: "0%", duration: dur * 1.05, ease: "power4.out" }
        );
      }

      if (heroMetaItems.length > 0) {
        gsap.fromTo(
          heroMetaItems,
          { y: dist * 0.65, clipPath: "inset(0% 0% 100% 0%)" },
          {
            y: 0,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: dur * 0.9,
            stagger: 0.09,
            ease: "power3.out",
            delay: 0.12,
            clearProps: "clipPath,transform",
          }
        );
      }

      if (devicesEl) {
        gsap.fromTo(
          devicesEl,
          { y: dist, scale: 0.91 },
          {
            y: 0,
            scale: 1,
            duration: dur * 1.15,
            ease: isAdaptive ? "power3.out" : "back.out(1.2)",
            delay: 0.14,
          }
        );

        if (!isAdaptive) {
          gsap.to(devicesEl, {
            y: -26,
            ease: "none",
            scrollTrigger: {
              trigger: root.querySelector("header"),
              start: "top top",
              end: "bottom top",
              scrub: 0.3,
            },
          });
        }
      }

      // Scroll-driven active pop/reveal choreography for every section
      const sections = root.querySelectorAll<HTMLElement>(
        '[data-work-section="true"]'
      );

      sections.forEach((sec) => {
        const rule = sec.querySelector('[data-scroll-rule="true"]');
        const headings = sec.querySelectorAll('[data-scroll-heading="true"]');
        const items = sec.querySelectorAll('[data-scroll-item="true"]');
        const horizItems = sec.querySelectorAll('[data-scroll-slide="true"]');
        const tags = sec.querySelectorAll('[data-scroll-tag="true"]');
        const stageBox = sec.querySelector('[data-scroll-stage="true"]');

        const secTl = gsap.timeline({
          scrollTrigger: {
            trigger: sec,
            start: "top 86%",
            toggleActions: "play none none reverse",
          },
        });

        if (rule) {
          secTl.fromTo(
            rule,
            { scaleX: 0 },
            { scaleX: 1, duration: dur * 0.8, ease: "power3.inOut" },
            0
          );
        }

        if (headings.length > 0) {
          secTl.fromTo(
            headings,
            {
              y: dist * 0.7,
              clipPath: "inset(0% 0% 100% 0%)",
            },
            {
              y: 0,
              clipPath: "inset(0% 0% 0% 0%)",
              duration: dur * 0.88,
              stagger: 0.08,
              ease: "power4.out",
              clearProps: "clipPath,transform",
            },
            0.08
          );
        }

        if (stageBox) {
          secTl.fromTo(
            stageBox,
            { y: dist * 1.15, scale: 0.91 },
            {
              y: 0,
              scale: 1,
              duration: dur * 1.1,
              ease: isAdaptive ? "power3.out" : "back.out(1.15)",
              clearProps: "transform",
            },
            0.16
          );
        }

        if (items.length > 0) {
          secTl.fromTo(
            items,
            { y: dist, scale: 0.94 },
            {
              y: 0,
              scale: 1,
              duration: dur * 0.95,
              stagger: 0.11,
              ease: isAdaptive ? "power3.out" : "back.out(1.25)",
              clearProps: "transform",
            },
            0.18
          );
        }

        if (horizItems.length > 0) {
          secTl.fromTo(
            horizItems,
            { x: isAdaptive ? -18 : -44, scale: 0.96 },
            {
              x: 0,
              scale: 1,
              duration: dur * 0.9,
              stagger: 0.12,
              ease: "power3.out",
              clearProps: "transform",
            },
            0.18
          );
        }

        if (tags.length > 0) {
          secTl.fromTo(
            tags,
            { y: dist * 0.5, scale: 0.72 },
            {
              y: 0,
              scale: 1,
              duration: dur * 0.72,
              stagger: 0.06,
              ease: isAdaptive ? "power2.out" : "back.out(1.6)",
              clearProps: "transform",
            },
            0.22
          );
        }
      });

      // Next-project footer scroll reveal
      const footer = root.querySelector('[data-work-footer="true"]');
      if (footer) {
        const nextLink = footer.querySelector('[data-scroll-next="true"]');
        if (nextLink) {
          gsap.fromTo(
            nextLink,
            { y: dist, scale: 0.95, clipPath: "inset(0% 0% 100% 0%)" },
            {
              y: 0,
              scale: 1,
              clipPath: "inset(0% 0% 0% 0%)",
              duration: dur * 1.05,
              ease: "power4.out",
              clearProps: "clipPath,transform",
              scrollTrigger: {
                trigger: footer,
                start: "top 88%",
                toggleActions: "play none none reverse",
              },
            }
          );
        }
      }
    }, root);

    return () => ctx.revert();
  }, [motionMode, projectId]);

  return (
    <div
      ref={rootRef}
      className={styles.pageRoot}
      data-work-project={project.id}
      data-theme={project.id}
    >
      <ReactiveEnvironment mode={motionMode} />

      <div className={styles.mainContainer}>
        {/* Top Bar */}
        <nav
          className={styles.topNav}
          aria-label="Project page navigation"
          data-work-reveal="topnav"
        >
          <Link
            href={`/prototype/hero#${project.id}`}
            className={`${styles.backLink} ic-underline-link`}
            onClick={() => {
              try {
                window.sessionStorage.setItem(
                  "hr-portfolio-hero-intro-seen",
                  "1"
                );
              } catch {
                // Ignore
              }
            }}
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

        {/* Cinematic Opening + DV-06 Overview Composition */}
        <header className={styles.heroGrid}>
          <div className={styles.heroMeta}>
            <div className={styles.eyebrowRow}>
              <span className={styles.themeMarker} aria-hidden="true" />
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

            <div className={styles.titleMask}>
              <h1 className={styles.title} data-work-reveal="title">
                {project.title}
              </h1>
            </div>
            <p className={styles.subtitle} data-work-reveal="hero-meta">
              {project.subtitle}
            </p>

            <div className={styles.metaTable} data-work-reveal="hero-meta">
              <div>
                <p className={styles.metaLabel}>Role</p>
                <p className={styles.metaValue}>{project.role}</p>
              </div>
              <div>
                <p className={styles.metaLabel}>System Direction</p>
                <p className={styles.metaValue}>{project.accentNote}</p>
              </div>
            </div>

            <p className={styles.purpose} data-work-reveal="hero-meta">
              {project.purpose}
            </p>
          </div>

          <div data-work-reveal="devices">
            <CombinedDeviceShowcase
              desktopAsset={desktopAsset}
              mobileAsset={mobileAsset}
              devicePrefix={`work-${project.id}`}
            />
          </div>
        </header>

        {/* Interactive Product Experience (Reused PRT-B.2 Engine with SVG Mask Transitions) */}
        <section
          className={styles.sectionBlock}
          aria-labelledby="preview-heading"
          data-work-section="true"
        >
          <div className={styles.sectionRule} data-scroll-rule="true" />
          <div className={styles.sectionHeader}>
            <div>
              <p className={styles.sectionEyebrow} data-scroll-heading="true">
                Interactive Exhibition
              </p>
              <h2
                id="preview-heading"
                className={styles.sectionHeading}
                data-scroll-heading="true"
              >
                Product Surfaces &amp; Interface States
              </h2>
            </div>
          </div>
          <div data-scroll-stage="true">
            <ProjectPreviewStage config={previewConfig} mode={motionMode} />
          </div>
        </section>

        {/* Core Capabilities + Infrastructure */}
        <section
          className={styles.sectionBlock}
          aria-labelledby="features-heading"
          data-work-section="true"
        >
          <div className={styles.sectionRule} data-scroll-rule="true" />
          <div className={styles.twoColEditorial}>
            <div>
              <p className={styles.sectionEyebrow} data-scroll-heading="true">
                Capabilities
              </p>
              <h2
                id="features-heading"
                className={styles.sectionHeading}
                data-scroll-heading="true"
              >
                Core Features
              </h2>
              <ol className={styles.ruledList}>
                {project.coreFeatures.map((feat, idx) => (
                  <li
                    key={feat}
                    className={styles.ruledItem}
                    data-scroll-item="true"
                  >
                    <span className={styles.ruledIndex}>0{idx + 1}</span>
                    <p className={styles.ruledText}>{feat}</p>
                  </li>
                ))}
              </ol>
            </div>

            <div className={styles.stackColumn}>
              <div>
                <p className={styles.sectionEyebrow} data-scroll-heading="true">
                  Infrastructure
                </p>
                <h2
                  className={styles.sectionHeading}
                  data-scroll-heading="true"
                >
                  Technology Stack
                </h2>
              </div>
              <div className={styles.stackRow}>
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className={styles.stackTag}
                    data-scroll-tag="true"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Organized Technology Architecture + Silent PRT-B.4 Boundary */}
        <section
          className={styles.sectionBlock}
          aria-labelledby="architecture-heading"
          data-work-section="true"
        >
          <div className={styles.sectionRule} data-scroll-rule="true" />
          <p className={styles.sectionEyebrow} data-scroll-heading="true">
            System Design
          </p>
          <h2
            id="architecture-heading"
            className={styles.sectionHeading}
            data-scroll-heading="true"
          >
            System Architecture Overview
          </h2>
          <p className={styles.archSummary} data-scroll-item="true">
            {project.architectureSummary}
          </p>

          <div className={styles.archLedger}>
            {project.architectureNodes.map((node) => (
              <div
                key={node.layer}
                className={styles.archRow}
                data-scroll-slide="true"
              >
                <p className={styles.archLayer}>{node.layer}</p>
                <p className={styles.archTech}>{node.technology}</p>
                <p className={styles.archBody}>{node.responsibility}</p>
              </div>
            ))}
          </div>

          <div data-prt-b4-slot={project.id}>
            <EngineeringExplorer
              projectId={project.id}
              motionMode={motionMode}
            />
          </div>
        </section>

        {/* Technical Decisions */}
        <section
          className={styles.sectionBlock}
          aria-labelledby="decisions-heading"
          data-work-section="true"
        >
          <div className={styles.sectionRule} data-scroll-rule="true" />
          <p className={styles.sectionEyebrow} data-scroll-heading="true">
            Engineering Tradeoffs
          </p>
          <h2
            id="decisions-heading"
            className={styles.sectionHeading}
            data-scroll-heading="true"
          >
            Technical Decisions
          </h2>
          <div className={styles.editorialColumns}>
            {project.technicalDecisions.map((item) => (
              <article
                key={item.title}
                className={styles.editorialEntry}
                data-scroll-item="true"
              >
                <h3 className={styles.entryTitle}>{item.title}</h3>
                <p className={styles.entryBody}>{item.rationale}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Challenges and Solutions */}
        <section
          className={styles.sectionBlock}
          aria-labelledby="challenges-heading"
          data-work-section="true"
        >
          <div className={styles.sectionRule} data-scroll-rule="true" />
          <p className={styles.sectionEyebrow} data-scroll-heading="true">
            Problem Solving
          </p>
          <h2
            id="challenges-heading"
            className={styles.sectionHeading}
            data-scroll-heading="true"
          >
            Challenges &amp; Solutions
          </h2>
          <div className={styles.archLedger}>
            {project.challengesAndSolutions.map((item) => (
              <article
                key={item.challenge}
                className={styles.challengePair}
                data-scroll-item="true"
              >
                <div>
                  <p className={styles.challengeLabel}>Challenge</p>
                  <p className={styles.entryBody}>{item.challenge}</p>
                </div>
                <div>
                  <p className={styles.challengeLabel}>Resolution</p>
                  <p className={styles.entryBody}>{item.solution}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Verified Outcomes */}
        <section
          className={styles.sectionBlock}
          aria-labelledby="outcomes-heading"
          data-work-section="true"
        >
          <div className={styles.sectionRule} data-scroll-rule="true" />
          <p className={styles.sectionEyebrow} data-scroll-heading="true">
            Evidence
          </p>
          <h2
            id="outcomes-heading"
            className={styles.sectionHeading}
            data-scroll-heading="true"
          >
            Verified Implementation Results
          </h2>
          <ol className={styles.ruledList}>
            {project.verifiedOutcomes.map((outcome, idx) => (
              <li
                key={outcome}
                className={styles.ruledItem}
                data-scroll-item="true"
              >
                <span className={styles.ruledIndex}>0{idx + 1}</span>
                <p className={styles.ruledText}>{outcome}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Cinematic Next-Project Footer */}
        <footer className={styles.nextProjectBand} data-work-footer="true">
          {nextProject ? (
            <Link
              href={`/work/${nextProject.id}`}
              className={styles.nextProjectLink}
              data-scroll-next="true"
            >
              <div>
                <span className={styles.nextMeta}>
                  Next Case Study · {nextProject.number}
                </span>
                <div className={styles.nextTitle}>{nextProject.title}</div>
              </div>
              <span className={styles.nextMeta}>
                Next: {nextProject.title} →
              </span>
            </Link>
          ) : null}

          <div className={styles.bottomRow}>
            <Link
              href={`/prototype/hero#${project.id}`}
              className={`${styles.backLink} ic-underline-link`}
              onClick={() => {
                try {
                  window.sessionStorage.setItem(
                    "hr-portfolio-hero-intro-seen",
                    "1"
                  );
                } catch {
                  // Ignore
                }
              }}
            >
              ← Back to Selected Work
            </Link>

            {prevProject ? (
              <Link
                href={`/work/${prevProject.id}`}
                className={styles.secondaryLink}
              >
                ← Previous: {prevProject.title}
              </Link>
            ) : null}
          </div>
        </footer>
      </div>
    </div>
  );
}
