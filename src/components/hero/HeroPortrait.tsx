interface HeroPortraitProps {
  frameClassName?: string;
  depthLayerClassName?: string;
  scrollLayerClassName?: string;
  apertureClassName?: string;
  imageClassName?: string;
}

/**
 * Approved P06 portrait integration (HC-1.0 / AE-1.0).
 * Uses nested transform ownership layers:
 * - depthLayer: pointer 2.5D quickTo (x/y)
 * - scrollLayer: reserved for MOT-03 Aperture Descent
 * - aperture: stationary 4-edge CSS mask
 * - img: entrance timeline (opacity/scale/y)
 */
export function HeroPortrait({
  frameClassName,
  depthLayerClassName,
  scrollLayerClassName,
  apertureClassName,
  imageClassName,
}: HeroPortraitProps) {
  return (
    <div className={frameClassName} data-hero-portrait-frame="true">
      <div className={depthLayerClassName} data-depth-layer="portrait">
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
    </div>
  );
}
