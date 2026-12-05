"use client";

import { useEffect, useRef, useState } from "react";
import {
  CONTACT_INFO,
  INQUIRY_PURPOSES,
  type InquiryPurpose,
} from "@/lib/homepage-content";
import type { MotionMode } from "@/motion/policy";
import { ensureScrollTriggerRegistered, gsap } from "@/motion/scroll-trigger";
import styles from "./HomepageSections.module.css";

interface ContactSectionProps {
  mode: MotionMode;
  purpose: InquiryPurpose;
  onPurposeChange: (purpose: InquiryPurpose) => void;
}

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

/**
 * D-06 Contact (Chapter 07 — The Final Invitation).
 * Implements MOT-21 & MOT-22: LET'S CONNECT. monumental typography,
 * underline-based editorial inputs, draft preservation, and honest prototype status.
 */
export function ContactSection({
  mode,
  purpose,
  onPurposeChange,
}: ContactSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submittedLocal, setSubmittedLocal] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || mode === "reduced") return;

    ensureScrollTriggerRegistered();
    const ctx = gsap.context(() => {
      const rule = el.querySelector('[data-contact-anim="rule"]');
      const monument = el.querySelector('[data-contact-anim="monument"]');
      const square = el.querySelector('[data-contact-anim="square"]');

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top 85%",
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
      if (monument) {
        tl.fromTo(
          monument,
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, ease: "power3.out" },
          0.08
        );
      }
      if (square) {
        tl.fromTo(
          square,
          { scale: 0 },
          { scale: 1, duration: 0.35, ease: "back.out(1.7)" },
          0.24
        );
      }
    }, el);

    return () => ctx.revert();
  }, [mode]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors: FieldErrors = {};

    if (!name.trim()) {
      nextErrors.name = "Please enter your name.";
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (message.trim().length < 10) {
      nextErrors.message = "Please include at least 10 characters.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setSubmittedLocal(false);
      return;
    }

    setSubmittedLocal(true);
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className={styles.sectionRoot}
      aria-labelledby="contact-heading"
      data-chapter-section="contact"
    >
      <div className={styles.sectionInner}>
        <div className={styles.sectionRule} data-contact-anim="rule" />
        <p className={styles.chapterEyebrow}>07 — Contact</p>
        <div className={styles.contactMonumentRow}>
          <h2
            id="contact-heading"
            className={styles.contactMonument}
            data-contact-anim="monument"
          >
            LET&apos;S CONNECT.
          </h2>
          <span
            className={styles.terminalSquare}
            aria-hidden="true"
            data-contact-anim="square"
          />
        </div>
        <p className={styles.contactAvailability}>
          Open to full-time software engineering roles and select freelance
          collaborations.
        </p>

        <div className={styles.contactGrid}>
          <form
            className={styles.contactForm}
            onSubmit={handleSubmit}
            noValidate
            aria-label="Contact inquiry form"
          >
            <div className={styles.fieldRowTwo}>
              <div className={styles.fieldGroup}>
                <label htmlFor="contact-name" className={styles.fieldLabel}>
                  Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  className={styles.fieldUnderlineInput}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={
                    errors.name ? "contact-name-err" : undefined
                  }
                  placeholder="Your name"
                />
                {errors.name ? (
                  <p id="contact-name-err" className={styles.fieldError}>
                    {errors.name}
                  </p>
                ) : null}
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="contact-email" className={styles.fieldLabel}>
                  Email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  className={styles.fieldUnderlineInput}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email ? "contact-email-err" : undefined
                  }
                  placeholder="you@company.com"
                />
                {errors.email ? (
                  <p id="contact-email-err" className={styles.fieldError}>
                    {errors.email}
                  </p>
                ) : null}
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="contact-purpose" className={styles.fieldLabel}>
                Purpose
              </label>
              <select
                id="contact-purpose"
                name="purpose"
                className={styles.fieldUnderlineSelect}
                value={purpose}
                onChange={(e) =>
                  onPurposeChange(e.target.value as InquiryPurpose)
                }
              >
                {INQUIRY_PURPOSES.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="contact-message" className={styles.fieldLabel}>
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={3}
                className={styles.fieldUnderlineTextarea}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={
                  errors.message ? "contact-message-err" : undefined
                }
                placeholder="Tell me about the role, project, or collaboration..."
              />
              {errors.message ? (
                <p id="contact-message-err" className={styles.fieldError}>
                  {errors.message}
                </p>
              ) : null}
            </div>

            <button type="submit" className={`${styles.submitBtn} ic-press`}>
              Preview Inquiry
            </button>

            {submittedLocal ? (
              <p
                className={styles.prototypeNotice}
                role="status"
                data-contact-prototype-status="true"
              >
                Local prototype mode: form validation passed for{" "}
                <strong>{purpose}</strong>, and no email was sent. For live
                inquiries, write directly to{" "}
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className={styles.directLink}
                >
                  {CONTACT_INFO.email}
                </a>
                .
              </p>
            ) : null}
          </form>

          <div className={styles.contactDirect}>
            <div>
              <p className={styles.directLabel}>Direct Email</p>
              <a
                href={`mailto:${CONTACT_INFO.email}`}
                className={`${styles.directLink} ic-underline-link`}
              >
                {CONTACT_INFO.email}
              </a>
            </div>

            <div>
              <p className={styles.directLabel}>Profiles</p>
              <div
                style={{
                  display: "flex",
                  gap: "1.25rem",
                  marginTop: "0.25rem",
                }}
              >
                <a
                  href={CONTACT_INFO.github}
                  target="_blank"
                  rel="noreferrer"
                  className={`${styles.directLink} ic-underline-link`}
                >
                  GitHub ↗
                </a>
                <a
                  href={CONTACT_INFO.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className={`${styles.directLink} ic-underline-link`}
                >
                  LinkedIn ↗
                </a>
              </div>
            </div>

            <div>
              <p className={styles.directLabel}>Resume</p>
              <a
                href={CONTACT_INFO.resumeHref}
                download={CONTACT_INFO.resumeDownload}
                className={`${styles.directLink} ic-underline-link`}
              >
                Download PDF ↓
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
