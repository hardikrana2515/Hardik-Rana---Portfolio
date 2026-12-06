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
 * Organized into 01 Your details, 02 Inquiry purpose (native radio group),
 * and 03 Your message. Preserves visitor-entered draft across service handoffs.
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
  const [botcheck, setBotcheck] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const loadHCaptcha = () => {
      if (
        document.querySelector(
          'script[src="https://web3forms.com/client/script.js"]'
        )
      ) {
        return;
      }
      const script = document.createElement("script");
      script.src = "https://web3forms.com/client/script.js";
      script.async = true;
      script.defer = true;
      document.body.appendChild(script);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadHCaptcha();
          observer.disconnect();
        }
      },
      { rootMargin: "300px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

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
          toggleActions: "play none none reverse",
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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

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
      setSubmitStatus(null);
      return;
    }

    if (botcheck) {
      return;
    }

    const form = e.currentTarget;
    const hCaptchaResponse = form
      .querySelector<HTMLTextAreaElement>('textarea[name="h-captcha-response"]')
      ?.value?.trim();

    if (
      typeof window !== "undefined" &&
      "hcaptcha" in window &&
      !hCaptchaResponse
    ) {
      setSubmitStatus({
        type: "error",
        text: "Please complete the hCaptcha verification before submitting.",
      });
      return;
    }

    const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY?.trim();
    if (!accessKey) {
      setSubmitStatus({
        type: "error",
        text: "Contact form is not configured yet (missing access key).",
      });
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: accessKey,
          from_name: "Hardik Rana — Portfolio",
          name: name.trim(),
          email: email.trim(),
          replyto: email.trim(),
          subject: `[Portfolio] ${purpose} — ${name.trim()}`,
          purpose,
          message: message.trim(),
          botcheck: false,
          ...(hCaptchaResponse
            ? { "h-captcha-response": hCaptchaResponse }
            : {}),
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (response.status === 429) {
        setSubmitStatus({
          type: "error",
          text: "Submission limit reached. Please try again later or email me directly.",
        });
        return;
      }

      if (response.ok && data?.success) {
        setSubmitStatus({
          type: "success",
          text:
            data.message ||
            `Inquiry submitted for ${purpose}. Thank you for reaching out.`,
        });
        setName("");
        setEmail("");
        setMessage("");
        setErrors({});
        const win = window as Window & {
          hcaptcha?: { reset?: () => void };
        };
        win.hcaptcha?.reset?.();
      } else {
        setSubmitStatus({
          type: "error",
          text:
            data?.message ||
            "Unable to submit your inquiry right now. Please try again or use direct email.",
        });
      }
    } catch {
      setSubmitStatus({
        type: "error",
        text: "Network error while sending your inquiry. Please check your connection or use direct email.",
      });
    } finally {
      setIsSubmitting(false);
    }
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
            <fieldset className={styles.formSection}>
              <legend className={styles.formSectionLegend}>
                01 — Your details
              </legend>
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
            </fieldset>

            <fieldset className={styles.formSection}>
              <legend className={styles.formSectionLegend}>
                02 — Inquiry purpose
              </legend>
              <div
                className={styles.purposeRadioGrid}
                role="radiogroup"
                aria-label="Inquiry purpose"
              >
                {INQUIRY_PURPOSES.map((opt) => {
                  const checked = purpose === opt;
                  return (
                    <label
                      key={opt}
                      className={
                        checked
                          ? styles.purposeOptionActive
                          : styles.purposeOption
                      }
                    >
                      <input
                        type="radio"
                        name="purpose"
                        value={opt}
                        checked={checked}
                        onChange={() => onPurposeChange(opt)}
                        className={styles.purposeRadioInput}
                      />
                      <span>{opt}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className={styles.formSection}>
              <legend className={styles.formSectionLegend}>
                03 — Your message
              </legend>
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
            </fieldset>

            <input
              type="checkbox"
              name="botcheck"
              checked={botcheck}
              onChange={(e) => setBotcheck(e.target.checked)}
              style={{ display: "none" }}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />

            <div className="h-captcha" data-captcha="true" data-theme="dark" />

            <button
              type="submit"
              className={`${styles.submitBtn} ic-press`}
              disabled={isSubmitting}
              aria-busy={isSubmitting}
            >
              {isSubmitting ? "Sending Inquiry..." : "Send Inquiry"}
            </button>

            {submitStatus ? (
              <p
                className={styles.prototypeNotice}
                role="status"
                aria-live="polite"
                data-contact-status={submitStatus.type}
              >
                {submitStatus.text}{" "}
                {submitStatus.type === "error" ? (
                  <>
                    You can also write directly to{" "}
                    <a
                      href={`mailto:${CONTACT_INFO.email}`}
                      className={styles.directLink}
                    >
                      {CONTACT_INFO.email}
                    </a>
                    .
                  </>
                ) : null}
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
