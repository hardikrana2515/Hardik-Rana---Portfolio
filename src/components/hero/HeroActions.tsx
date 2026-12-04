interface HeroActionsProps {
  className?: string;
  primaryClassName?: string;
  magneticInnerClassName?: string;
  secondaryClassName?: string;
}

/**
 * Primary and supporting hero actions (Explore Work, Contact, Resume).
 * Keeps the clickable <a> stationary while animating an inner span for magnetic feedback.
 */
export function HeroActions({
  className,
  primaryClassName,
  magneticInnerClassName,
  secondaryClassName,
}: HeroActionsProps) {
  return (
    <div className={className} data-hero-actions="true">
      <a
        href="#work"
        className={primaryClassName}
        data-hero-action-item="true"
        data-magnetic-target="explore"
      >
        <span className={magneticInnerClassName} data-magnetic-inner="explore">
          <span>Explore Work</span>
          <span aria-hidden="true">→</span>
        </span>
      </a>
      <a
        href="#contact"
        className={secondaryClassName}
        data-hero-action-item="true"
      >
        Contact
      </a>
      <a
        href="/resume.pdf"
        download="Hardik_Rana_Resume.pdf"
        className={secondaryClassName}
        data-hero-action-item="true"
      >
        Resume
      </a>
    </div>
  );
}
