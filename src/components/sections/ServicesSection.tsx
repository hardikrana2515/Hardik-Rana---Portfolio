"use client";

import { useEffect, useRef } from "react";
import { SERVICE_OFFERINGS, type InquiryPurpose } from "@/lib/homepage-content";
import type { MotionMode } from "@/motion/policy";
import { ensureScrollTriggerRegistered, gsap } from "@/motion/scroll-trigger";
import styles from "./HomepageSections.module.css";

interface ServicesSectionProps {
  mode: MotionMode;
  onInquireService: (purpose: InquiryPurpose, serviceTitle: string) => void;
}

/**
 * D-03 Services (Chapter 04 — From Requirements to Reality).
 * Implements MOT-17: three verified service categories with direct inquiry handoff to Contact.
 */
export function ServicesSection({
  mode,
  onInquireService,
}: ServicesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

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
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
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

        <div className={styles.servicesList}>
          {SERVICE_OFFERINGS.map((service) => (
            <article
              key={service.id}
              className={styles.serviceRow}
              data-srv-anim="row"
            >
              <div>
                <span className={styles.serviceNum}>{service.number}</span>
                <h3 className={styles.serviceTitle}>{service.title}</h3>
              </div>

              <div>
                <p className={styles.serviceDesc}>{service.summary}</p>
                <ul className={styles.serviceDeliverables}>
                  {service.deliverables.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                className={`${styles.serviceAction} ic-press`}
                onClick={() =>
                  onInquireService(service.defaultPurpose, service.title)
                }
              >
                <span>Inquire</span>
                <span className="ic-arrow-shift" aria-hidden="true">
                  →
                </span>
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
