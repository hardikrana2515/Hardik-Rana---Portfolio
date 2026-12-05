"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { SERVICE_OFFERINGS, type InquiryPurpose } from "@/lib/homepage-content";
import type { MotionMode } from "@/motion/policy";
import { ensureScrollTriggerRegistered, gsap } from "@/motion/scroll-trigger";
import styles from "./HomepageSections.module.css";

interface ServicesSectionProps {
  mode: MotionMode;
  onInquireService: (purpose: InquiryPurpose, serviceTitle: string) => void;
}

function ServiceIllustration({ id, mode }: { id: string; mode: MotionMode }) {
  const svgRef = useRef<SVGSVGElement>(null);

  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg || mode === "reduced") return;

    const ctx = gsap.context(() => {
      const parts = svg.querySelectorAll('[data-srv-part="enter"]');
      const paths = svg.querySelectorAll<SVGGeometryElement>(
        '[data-srv-part="draw"]'
      );

      const tl = gsap.timeline();
      if (parts.length) {
        tl.fromTo(
          parts,
          { y: 10, opacity: 0, scale: 0.96, transformOrigin: "center center" },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.42,
            stagger: 0.06,
            ease: "power3.out",
          },
          0
        );
      }
      paths.forEach((p, idx) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        tl.to(
          p,
          { strokeDashoffset: 0, duration: 0.48, ease: "power2.out" },
          0.12 + idx * 0.06
        );
      });
    }, svgRef);

    return () => ctx.revert();
  }, [id, mode]);

  if (id === "frontend-dev") {
    return (
      <svg
        ref={svgRef}
        viewBox="0 0 360 220"
        className={styles.serviceStageSvg}
        aria-hidden="true"
      >
        {/* Desktop Browser Frame */}
        <g data-srv-part="enter">
          <rect
            x="16"
            y="18"
            width="236"
            height="168"
            rx="8"
            fill="#111211"
            stroke="#52554C"
            strokeWidth="1.4"
          />
          <line
            x1="16"
            y1="42"
            x2="252"
            y2="42"
            stroke="#2E302B"
            strokeWidth="1"
          />
          <circle cx="30" cy="30" r="3" fill="#C77C70" />
          <circle cx="42" cy="30" r="3" fill="#D4AD68" />
          <circle cx="54" cy="30" r="3" fill="#75B99A" />
          {/* Nav bar */}
          <rect x="140" y="26" width="30" height="6" rx="3" fill="#3A3D36" />
          <rect x="178" y="26" width="30" height="6" rx="3" fill="#3A3D36" />
          <rect x="216" y="26" width="22" height="6" rx="3" fill="#D4AD68" />
        </g>

        {/* Hero & UI Component Blocks inside Browser */}
        <g data-srv-part="enter">
          <rect
            x="32"
            y="56"
            width="124"
            height="56"
            rx="5"
            fill="#181A18"
            stroke="#789FCB"
            strokeWidth="1.1"
          />
          <line
            x1="44"
            y1="72"
            x2="112"
            y2="72"
            stroke="#E6E0D4"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <line
            x1="44"
            y1="84"
            x2="138"
            y2="84"
            stroke="#6E7268"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <rect x="44" y="94" width="42" height="10" rx="3" fill="#D4AD68" />
        </g>

        {/* Code / Component Hierarchy */}
        <g data-srv-part="enter">
          <rect
            x="168"
            y="56"
            width="70"
            height="56"
            rx="5"
            fill="#151715"
            stroke="#3A3D36"
            strokeWidth="1"
          />
          <line
            x1="178"
            y1="70"
            x2="216"
            y2="70"
            stroke="#75B99A"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="184"
            y1="82"
            x2="226"
            y2="82"
            stroke="#789FCB"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <line
            x1="184"
            y1="94"
            x2="210"
            y2="94"
            stroke="#8D80B5"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>

        {/* Bottom Cards */}
        <g data-srv-part="enter">
          <rect
            x="32"
            y="124"
            width="96"
            height="46"
            rx="5"
            fill="#161816"
            stroke="#2E302B"
            strokeWidth="1"
          />
          <rect
            x="140"
            y="124"
            width="98"
            height="46"
            rx="5"
            fill="#161816"
            stroke="#2E302B"
            strokeWidth="1"
          />
        </g>

        {/* Responsive Adaptation Connector */}
        <path
          data-srv-part="draw"
          d="M 252 108 L 274 108"
          fill="none"
          stroke="#D4AD68"
          strokeWidth="1.6"
          strokeDasharray="4 3"
        />

        {/* Smartphone Adaptation */}
        <g data-srv-part="enter">
          <rect
            x="274"
            y="48"
            width="70"
            height="148"
            rx="12"
            fill="#111211"
            stroke="#D4AD68"
            strokeWidth="1.4"
          />
          <rect x="298" y="56" width="22" height="3" rx="1.5" fill="#3A3D36" />
          <rect
            x="284"
            y="70"
            width="50"
            height="36"
            rx="4"
            fill="#181A18"
            stroke="#789FCB"
            strokeWidth="1"
          />
          <line
            x1="291"
            y1="82"
            x2="322"
            y2="82"
            stroke="#E6E0D4"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <rect x="291" y="92" width="24" height="7" rx="2" fill="#D4AD68" />
          <rect
            x="284"
            y="116"
            width="50"
            height="30"
            rx="4"
            fill="#161816"
            stroke="#2E302B"
            strokeWidth="1"
          />
          <rect
            x="284"
            y="154"
            width="50"
            height="28"
            rx="4"
            fill="#161816"
            stroke="#2E302B"
            strokeWidth="1"
          />
        </g>
      </svg>
    );
  }

  if (id === "backend-dev") {
    return (
      <svg
        ref={svgRef}
        viewBox="0 0 360 220"
        className={styles.serviceStageSvg}
        aria-hidden="true"
      >
        {/* HTTP Request Capsule */}
        <g data-srv-part="enter">
          <rect
            x="14"
            y="62"
            width="68"
            height="32"
            rx="16"
            fill="#151715"
            stroke="#789FCB"
            strokeWidth="1.4"
          />
          <text
            x="48"
            y="82"
            textAnchor="middle"
            fill="#E6E0D4"
            fontSize="10"
            fontFamily="var(--font-mono)"
          >
            HTTP REQ
          </text>
        </g>

        <path
          data-srv-part="draw"
          d="M 82 78 L 120 78"
          fill="none"
          stroke="#789FCB"
          strokeWidth="1.8"
        />

        {/* Rounded API Server + Auth & Logic */}
        <g data-srv-part="enter">
          <rect
            x="120"
            y="36"
            width="116"
            height="136"
            rx="10"
            fill="#121412"
            stroke="#D4AD68"
            strokeWidth="1.5"
          />
          <text
            x="178"
            y="58"
            textAnchor="middle"
            fill="#D4AD68"
            fontSize="10"
            fontFamily="var(--font-mono)"
          >
            API SERVER
          </text>
          <rect
            x="134"
            y="72"
            width="88"
            height="26"
            rx="5"
            fill="#1A1C19"
            stroke="#52554C"
            strokeWidth="1"
          />
          <text
            x="178"
            y="89"
            textAnchor="middle"
            fill="#E6E0D4"
            fontSize="9"
            fontFamily="var(--font-mono)"
          >
            Auth &amp; Validate
          </text>
          <rect
            x="134"
            y="108"
            width="88"
            height="26"
            rx="5"
            fill="#1A1C19"
            stroke="#52554C"
            strokeWidth="1"
          />
          <text
            x="178"
            y="125"
            textAnchor="middle"
            fill="#E6E0D4"
            fontSize="9"
            fontFamily="var(--font-mono)"
          >
            Business Logic
          </text>
          <circle cx="144" cy="154" r="3.5" fill="#75B99A" />
          <circle cx="158" cy="154" r="3.5" fill="#D4AD68" />
        </g>

        <path
          data-srv-part="draw"
          d="M 236 96 L 274 96"
          fill="none"
          stroke="#75B99A"
          strokeWidth="1.8"
        />

        {/* Database Cylinder */}
        <g data-srv-part="enter">
          <ellipse
            cx="312"
            cy="72"
            rx="34"
            ry="12"
            fill="#1E362B"
            stroke="#75B99A"
            strokeWidth="1.4"
          />
          <path
            d="M 278 72 L 278 128 A 34 12 0 0 0 346 128 L 346 72"
            fill="#14241D"
            stroke="#75B99A"
            strokeWidth="1.4"
          />
          <path
            d="M 278 100 A 34 12 0 0 0 346 100"
            fill="none"
            stroke="#75B99A"
            strokeWidth="1.1"
          />
          <text
            x="312"
            y="162"
            textAnchor="middle"
            fill="#75B99A"
            fontSize="10"
            fontFamily="var(--font-mono)"
          >
            DATABASE
          </text>
        </g>

        {/* Return Response Capsule */}
        <path
          data-srv-part="draw"
          d="M 120 144 L 82 144"
          fill="none"
          stroke="#75B99A"
          strokeWidth="1.8"
        />
        <g data-srv-part="enter">
          <rect
            x="14"
            y="128"
            width="68"
            height="32"
            rx="16"
            fill="#151715"
            stroke="#75B99A"
            strokeWidth="1.4"
          />
          <text
            x="48"
            y="148"
            textAnchor="middle"
            fill="#75B99A"
            fontSize="10"
            fontFamily="var(--font-mono)"
          >
            200 OK
          </text>
        </g>
      </svg>
    );
  }

  // API Integration
  return (
    <svg
      ref={svgRef}
      viewBox="0 0 360 220"
      className={styles.serviceStageSvg}
      aria-hidden="true"
    >
      {/* Central Application API */}
      <g data-srv-part="enter">
        <rect
          x="126"
          y="78"
          width="108"
          height="64"
          rx="10"
          fill="#121412"
          stroke="#D4AD68"
          strokeWidth="1.6"
        />
        <text
          x="180"
          y="106"
          textAnchor="middle"
          fill="#D4AD68"
          fontSize="10.5"
          fontFamily="var(--font-mono)"
        >
          APP API
        </text>
        <text
          x="180"
          y="123"
          textAnchor="middle"
          fill="#A6A296"
          fontSize="8.5"
          fontFamily="var(--font-mono)"
        >
          Webhooks &amp; Sync
        </text>
      </g>

      {/* Connectors */}
      <path
        data-srv-part="draw"
        d="M 126 96 L 78 54"
        fill="none"
        stroke="#789FCB"
        strokeWidth="1.5"
      />
      <path
        data-srv-part="draw"
        d="M 126 124 L 78 166"
        fill="none"
        stroke="#75B99A"
        strokeWidth="1.5"
      />
      <path
        data-srv-part="draw"
        d="M 234 96 L 282 54"
        fill="none"
        stroke="#8D80B5"
        strokeWidth="1.5"
      />
      <path
        data-srv-part="draw"
        d="M 234 124 L 282 166"
        fill="none"
        stroke="#70B6BE"
        strokeWidth="1.5"
      />

      {/* External Service Categories */}
      <g data-srv-part="enter">
        <rect
          x="14"
          y="24"
          width="88"
          height="36"
          rx="6"
          fill="#151715"
          stroke="#789FCB"
          strokeWidth="1.2"
        />
        <text
          x="58"
          y="46"
          textAnchor="middle"
          fill="#E6E0D4"
          fontSize="9.5"
          fontFamily="var(--font-mono)"
        >
          Payments
        </text>
      </g>
      <g data-srv-part="enter">
        <rect
          x="14"
          y="160"
          width="88"
          height="36"
          rx="6"
          fill="#151715"
          stroke="#75B99A"
          strokeWidth="1.2"
        />
        <text
          x="58"
          y="182"
          textAnchor="middle"
          fill="#E6E0D4"
          fontSize="9.5"
          fontFamily="var(--font-mono)"
        >
          Commerce
        </text>
      </g>
      <g data-srv-part="enter">
        <rect
          x="258"
          y="24"
          width="88"
          height="36"
          rx="6"
          fill="#151715"
          stroke="#8D80B5"
          strokeWidth="1.2"
        />
        <text
          x="302"
          y="46"
          textAnchor="middle"
          fill="#E6E0D4"
          fontSize="9.5"
          fontFamily="var(--font-mono)"
        >
          AI Services
        </text>
      </g>
      <g data-srv-part="enter">
        <rect
          x="258"
          y="160"
          width="88"
          height="36"
          rx="6"
          fill="#151715"
          stroke="#70B6BE"
          strokeWidth="1.2"
        />
        <text
          x="302"
          y="182"
          textAnchor="middle"
          fill="#E6E0D4"
          fontSize="9.5"
          fontFamily="var(--font-mono)"
        >
          Financial Data
        </text>
      </g>
    </svg>
  );
}

/**
 * D-03 Services (Chapter 04 — From Requirements to Reality).
 * Implements MOT-17: 3-service editorial selector + substantial GSAP-animated SVG scene.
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
          start: "top 72%",
          toggleActions: "play none none reverse",
        },
      });

      if (rule) {
        tl.fromTo(
          rule,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.55, ease: "power3.inOut" },
          0
        );
      }
      if (rows.length) {
        tl.fromTo(
          rows,
          { y: 30, scale: 0.985, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.6,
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
            <div className={styles.serviceSpotlightBody}>
              <div className={styles.serviceCopyCol}>
                <span className={styles.serviceNum}>
                  {activeService.number} · SERVICE
                </span>
                <h3 className={styles.serviceTitle}>{activeService.title}</h3>
                <p className={styles.serviceDesc}>{activeService.summary}</p>
                <ul className={styles.serviceDeliverables}>
                  {activeService.deliverables.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>

              <div className={styles.serviceIllustrationCol}>
                <ServiceIllustration id={activeService.id} mode={mode} />
              </div>
            </div>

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
