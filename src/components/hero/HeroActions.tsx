interface HeroActionsProps {
  className?: string;
  primaryClassName?: string;
  secondaryClassName?: string;
}

/**
 * Primary and supporting hero actions (Explore Work, Contact, Resume).
 * All interactive targets satisfy >= 44px touch-target sizing.
 */
export function HeroActions({
  className,
  primaryClassName,
  secondaryClassName,
}: HeroActionsProps) {
  return (
    <div className={className} data-hero-actions="true">
      <a href="#work" className={primaryClassName}>
        <span>Explore Work</span>
        <span aria-hidden="true">→</span>
      </a>
      <a href="#contact" className={secondaryClassName}>
        Contact
      </a>
      <a
        href="/resume.pdf"
        download="Hardik_Rana_Resume.pdf"
        className={secondaryClassName}
      >
        Resume
      </a>
    </div>
  );
}
