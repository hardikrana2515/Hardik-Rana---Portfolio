interface HeroPortraitProps {
  frameClassName?: string;
  apertureClassName?: string;
  imageClassName?: string;
}

/**
 * Approved P06 portrait integration (HC-1.0 / AE-1.0).
 * Preserves original dark low-key lighting and unobstructed facial profile.
 * Uses optimized WebP derivatives (65.4 KB desktop, 26.9 KB mobile).
 */
export function HeroPortrait({
  frameClassName,
  apertureClassName,
  imageClassName,
}: HeroPortraitProps) {
  return (
    <div className={frameClassName} data-hero-portrait-frame="true">
      <div className={apertureClassName} data-hero-portrait-aperture="true">
        <picture>
          <source
            media="(max-width: 767px)"
            srcSet="/media/hero/p06-hero-mobile.webp"
            type="image/webp"
          />
          <img
            src="/media/hero/p06-hero-desktop.webp"
            alt="Hardik Rana — contemplative rim-lit profile portrait"
            width={1122}
            height={1402}
            fetchPriority="high"
            decoding="sync"
            className={imageClassName}
            data-hero-portrait-img="true"
          />
        </picture>
      </div>
    </div>
  );
}
