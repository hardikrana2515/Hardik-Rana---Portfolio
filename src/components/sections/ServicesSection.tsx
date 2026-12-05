"use client";

import { useEffect, useRef, useState } from "react";
import { SERVICE_OFFERINGS, type InquiryPurpose } from "@/lib/homepage-content";
import type { MotionMode } from "@/motion/policy";
import { ensureScrollTriggerRegistered, gsap } from "@/motion/scroll-trigger";
import styles from "./HomepageSections.module.css";

interface ServicesSectionProps {
  mode: MotionMode;
  onInquireService: (purpose: InquiryPurpose, serviceTitle: string) => void;
}

function ServiceSchematic({ id }: { id: string }) {
  if (id === "frontend-dev") {
    return (
      <svg
        viewBox="0 0 180 90"
        className={styles.serviceSvg}
        aria-hidden="true"
      >
        <rect
          x="12"
          y="14"
          width="104"
          height="62"
          rx="4"
          fill="#121412"
          stroke="#D4AD68"
          strokeWidth="1.2"
        />
        <line
          x1="22"
          y1="28"
          x2="72"
          y2="28"
          stroke="#E6E0D4"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line
          x1="22"
          y1="38"
          x2="96"
          y2="38"
          stroke="#6E7268"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <rect
          x="22"
          y="48"
          width="38"
          height="18"
          rx="2"
          fill="rgba(212,173,104,0.16)"
          stroke="#D4AD68"
          strokeWidth="1"
        />
        <rect
          x="128"
          y="24"
          width="40"
          height="52"
          rx="4"
          fill="#121412"
          stroke="#789FCB"
          strokeWidth="1.2"
        />
        <line
          x1="136"
          y1="38"
          x2="160"
          y2="38"
          stroke="#789FCB"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <line
          x1="136"
          y1="46"
          x2="154"
          y2="46"
          stroke="#6E7268"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (id === "backend-dev") {
    return (
      <svg
        viewBox="0 0 180 90"
        className={styles.serviceSvg}
        aria-hidden="true"
      >
        <rect
          x="14"
          y="30"
          width="36"
          height="30"
          rx="4"
          fill="#121412"
          stroke="#789FCB"
          strokeWidth="1.2"
        />
        <rect
          x="72"
          y="24"
          width="40"
          height="42"
          rx="4"
          fill="#121412"
          stroke="#D4AD68"
          strokeWidth="1.3"
        />
        <ellipse
          cx="148"
          cy="34"
          rx="18"
          ry="7"
          fill="#121412"
          stroke="#75B99A"
          strokeWidth="1.2"
        />
        <path
          d="M130 34v22c0 4 8 7 18 7s18-3 18-7V34"
          fill="none"
          stroke="#75B99A"
          strokeWidth="1.2"
        />
        <line
          x1="50"
          y1="45"
          x2="72"
          y2="45"
          stroke="#D4AD68"
          strokeWidth="1.4"
        />
        <line
          x1="112"
          y1="45"
          x2="130"
          y2="45"
          stroke="#75B99A"
          strokeWidth="1.4"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 180 90" className={styles.serviceSvg} aria-hidden="true">
      <circle
        cx="90"
        cy="45"
        r="14"
        fill="#121412"
        stroke="#D4AD68"
        strokeWidth="1.4"
      />
      <circle
        cx="32"
        cy="24"
        r="9"
        fill="#121412"
        stroke="#789FCB"
        strokeWidth="1.2"
      />
      <circle
        cx="32"
        cy="66"
        r="9"
        fill="#121412"
        stroke="#75B99A"
        strokeWidth="1.2"
      />
      <circle
        cx="148"
        cy="24"
        r="9"
        fill="#121412"
        stroke="#8D80B5"
        strokeWidth="1.2"
      />
      <circle
        cx="148"
        cy="66"
        r="9"
        fill="#121412"
        stroke="#70B6BE"
        strokeWidth="1.2"
      />
      <line
        x1="41"
        y1="28"
        x2="77"
        y2="40"
        stroke="#5E6158"
        strokeWidth="1.2"
      />
      <line
        x1="41"
        y1="62"
        x2="77"
        y2="50"
        stroke="#5E6158"
        strokeWidth="1.2"
      />
      <line
        x1="103"
        y1="40"
        x2="139"
        y2="28"
        stroke="#5E6158"
        strokeWidth="1.2"
      />
      <line
        x1="103"
        y1="50"
        x2="139"
        y2="62"
        stroke="#5E6158"
        strokeWidth="1.2"
      />
    </svg>
  );
}

/**
 * D-03 Services (Chapter 04 — From Requirements to Reality).
 * Implements MOT-17: interactive 3-service editorial selector + spotlight panel.
 */
export function ServicesSection({
  mode,
  onInquireService,
}: ServicesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeId, setActiveId] = useState(SERVICE_OFFERINGS[0].id);

  const activeService =
    SERVICE_OFFERINGS.find((s) => s.id === activeId) ?? SERVICE_OFFERINGS[0];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || mode === "reduced") return;

    ensureScrollTriggerRegistered();
    const ctx = gsap.context(() => {
      const rule = el.querySelector('[data-srv-anim="rule"]');
      const rows = el.querySelectorAll('[data-srv-anim="row"]');

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top 82%",
          once: true,
        },
      });

      if (rule) {
        tl.fromTo(
          rule,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.45, ease: "power3.inOut" },
          0
        );
      }
      if (rows.length) {
        tl.fromTo(
          rows,
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.42,
            stagger: 0.08,
            ease: "power3.out",
          },
          0.1
        );
      }
    }, el);

    return () => ctx.revert();
  }, [mode]);

  return (
    <section
      id="services"
      ref={sectionRef}
      className={styles.sectionRoot}
      aria-labelledby="services-heading"
      data-chapter-section="services"
    >
      <div className={styles.sectionInner}>
        <div className={styles.sectionRule} data-srv-anim="rule" />
        <p className={styles.chapterEyebrow}>04 — Services</p>
        <h2 id="services-heading" className={styles.sectionHeading}>
          From Requirements to Reality
        </h2>

        <div className={styles.servicesEditorialGrid}>
          <div
            className={styles.servicesIndex}
            role="tablist"
            aria-label="Service offerings"
          >
            {SERVICE_OFFERINGS.map((service) => {
              const isActive = service.id === activeService.id;
              return (
                <button
                  key={service.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={
                    isActive ? styles.serviceTabActive : styles.serviceTab
                  }
                  data-srv-anim="row"
                  onClick={() => setActiveId(service.id)}
                >
                  <span className={styles.serviceNum}>{service.number}</span>
                  <span className={styles.serviceTabTitle}>
                    {service.title}
                  </span>
                </button>
              );
            })}
          </div>

          <article
            className={styles.serviceSpotlight}
            aria-live="polite"
            data-service-spotlight="true"
          >
            <div className={styles.serviceSpotlightTop}>
              <div>
                <span className={styles.serviceNum}>
                  {activeService.number} · SERVICE
                </span>
                <h3 className={styles.serviceTitle}>{activeService.title}</h3>
              </div>
              <ServiceSchematic id={activeService.id} />
            </div>

            <p className={styles.serviceDesc}>{activeService.summary}</p>

            <ul className={styles.serviceDeliverables}>
              {activeService.deliverables.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>

            <div className={styles.serviceFooter}>
              <p className={styles.evidenceProjects}>
                Evidence: {activeService.evidenceProjects.join(" · ")}
              </p>
              <button
                type="button"
                className={`${styles.serviceAction} ic-press`}
                onClick={() =>
                  onInquireService(
                    activeService.defaultPurpose,
                    activeService.title
                  )
                }
              >
                <span>Inquire</span>
                <span className="ic-arrow-shift" aria-hidden="true">
                  →
                </span>
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
