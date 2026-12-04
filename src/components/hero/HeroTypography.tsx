interface HeroTypographyProps {
  className?: string;
  roleClassName?: string;
  metaClassName?: string;
  statementClassName?: string;
}

/**
 * Supporting editorial typography grounded strictly in docs/02-content-inventory.md.
 * Exposes individual lines for coordinated editorial entrance choreography.
 */
export function HeroTypography({
  className,
  roleClassName,
  metaClassName,
  statementClassName,
}: HeroTypographyProps) {
  return (
    <div className={className} data-hero-support="true">
      <h1 className="sr-only">Hardik Rana — Full-Stack Developer</h1>
      <p className={roleClassName} data-hero-role="true">
        Full-Stack Developer
      </p>
      <p className={metaClassName} data-hero-meta="true">
        MERN &amp; FARM · Surat, India
      </p>
      <p className={statementClassName} data-hero-statement="true">
        Building complete software products with architectural precision — from
        responsive product interfaces to resilient backend systems and
        integrations.
      </p>
    </div>
  );
}
