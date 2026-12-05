interface HeroPortraitProps {
  frameClassName?: string;
  scrollLayerClassName?: string;
  apertureClassName?: string;
  imageClassName?: string;
}

/**
 * Approved P06 portrait integration (HC-1.0 / AE-1.0).
 * Remains stationary under pointer movement; uses scrollLayer for MOT-03 Aperture Descent.
 */
export function HeroPortrait({
  frameClassName,
  scrollLayerClassName,
  apertureClassName,
  imageClassName,
}: HeroPortraitProps) {
  return (
    <div className={frameClassName} data-hero-portrait-frame="true">
      <div className={scrollLayerClassName} data-scroll-layer="portrait">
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
    </div>
  );
}
