interface HeroTypographyProps {
  className?: string;
  roleClassName?: string;
  metaClassName?: string;
  statementClassName?: string;
}

/**
 * Supporting editorial typography grounded strictly in docs/02-content-inventory.md.
 * Screen-reader H1 is paired with visible role positioning and engineering statement.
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
      <p className={roleClassName}>Full-Stack Developer</p>
      <p className={metaClassName}>MERN &amp; FARM · Surat, India</p>
      <p className={statementClassName}>
        Building complete software products with architectural precision — from
        responsive product interfaces to resilient backend systems and
        integrations.
      </p>
    </div>
  );
}
