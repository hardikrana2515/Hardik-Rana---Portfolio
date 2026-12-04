import { HERO_M02_REST, type HeroWordmarkModel } from "@/lib/hero-identity";

interface IdentityWordmarkProps {
  model: HeroWordmarkModel;
  className?: string;
}

/**
 * Unified Industrial Cinema wordmark SVG.
 * Renders final HARDIK RANA (WM04-I01 or FM01) by default for SSR/no-JS fallback,
 * while exposing S0 (authoritative M02 rest) and anchor-bounded aperture groups
 * for continuous pantograph expansion in HeroMotionController.
 */
export function IdentityWordmark({ model, className }: IdentityWordmarkProps) {
  const { anchors, layout } = model;
  const style =
    model.opticalOffsetPercent !== 0
      ? { transform: `translateX(${model.opticalOffsetPercent}%)` }
      : undefined;

  const hardikEmerging = model.instances.filter(
    (i) => i.word === "HARDIK" && !i.isOriginalAnchor
  );
  const ranaEmerging = model.instances.filter(
    (i) => i.word === "RANA" && !i.isOriginalAnchor
  );
  const hAnchor = model.instances.find((i) => i.instanceId === "H-01")!;
  const rAnchor = model.instances.find((i) => i.instanceId === "R-02")!;

  return (
    <svg
      viewBox={model.viewBox}
      className={className}
      style={style}
      role="img"
      aria-label="HARDIK RANA"
      data-wordmark-id={model.id}
      data-wordmark-layout={layout}
    >
      <defs>
        <clipPath id={`hero-aperture-hardik-${layout}`}>
          <rect
            data-aperture-rect="hardik"
            x={0}
            y={-4}
            width={model.totalWidth}
            height={model.totalHeight + 8}
          />
        </clipPath>
        <clipPath id={`hero-aperture-rana-${layout}`}>
          <rect
            data-aperture-rect="rana"
            x={0}
            y={-4}
            width={model.totalWidth}
            height={model.totalHeight + 8}
          />
        </clipPath>
      </defs>

      {/* S0: Authoritative Original M02 rest state */}
      <g
        data-m02-rest="true"
        transform={`translate(${anchors.m02OriginX}, ${anchors.m02OriginY})`}
        style={{ display: "none" }}
        aria-hidden="true"
      >
        <path d={HERO_M02_REST.outerPath} fill={HERO_M02_REST.fills.ivory} />
        <path d={HERO_M02_REST.counterPath} fill={HERO_M02_REST.fills.canvas} />
        <rect
          x={HERO_M02_REST.crossbar.x}
          y={HERO_M02_REST.crossbar.y}
          width={HERO_M02_REST.crossbar.width}
          height={HERO_M02_REST.crossbar.height}
          fill={HERO_M02_REST.fills.brass}
          data-rest-crossbar="true"
        />
      </g>

      {/* S1..S3: Ten independently addressable instances */}
      <g data-wordmark-active="true" aria-hidden="true">
        {/* Anchor-bounded HARDIK interior field (A-01..K-01) */}
        <g
          clipPath={`url(#hero-aperture-hardik-${layout})`}
          data-emerging-group="hardik"
        >
          {hardikEmerging.map((inst) => (
            <g
              key={inst.instanceId}
              transform={`translate(${inst.x}, ${inst.y})`}
              data-instance-id={inst.instanceId}
              data-glyph-id={inst.glyphId}
            >
              <path
                d={inst.glyph.ivoryPath}
                fill={HERO_M02_REST.fills.ivory}
                fillRule={inst.glyph.hasCounter ? "evenodd" : undefined}
              />
            </g>
          ))}
        </g>

        {/* Anchor-bounded RANA trailing field (A-02..A-03) */}
        <g
          clipPath={`url(#hero-aperture-rana-${layout})`}
          data-emerging-group="rana"
        >
          {ranaEmerging.map((inst) => (
            <g
              key={inst.instanceId}
              transform={`translate(${inst.x}, ${inst.y})`}
              data-instance-id={inst.instanceId}
              data-glyph-id={inst.glyphId}
            >
              <path
                d={inst.glyph.ivoryPath}
                fill={HERO_M02_REST.fills.ivory}
                fillRule={inst.glyph.hasCounter ? "evenodd" : undefined}
              />
            </g>
          ))}
        </g>

        {/* Persistent H-01 anchor (owns Brass crossbar) */}
        <g
          transform={`translate(${hAnchor.x}, ${hAnchor.y})`}
          data-instance-id={hAnchor.instanceId}
          data-glyph-id={hAnchor.glyphId}
          data-anchor={hAnchor.anchorRole}
        >
          <path d={hAnchor.glyph.ivoryPath} fill={HERO_M02_REST.fills.ivory} />
          {hAnchor.glyph.brassCrossbar ? (
            <rect
              x={hAnchor.glyph.brassCrossbar.x}
              y={hAnchor.glyph.brassCrossbar.y}
              width={hAnchor.glyph.brassCrossbar.width}
              height={hAnchor.glyph.brassCrossbar.height}
              fill={HERO_M02_REST.fills.brass}
              data-accent="m02-crossbar"
            />
          ) : null}
        </g>

        {/* Persistent R-02 anchor (owns R01 -> R02 refinement) */}
        <g
          transform={`translate(${rAnchor.x}, ${rAnchor.y})`}
          data-instance-id={rAnchor.instanceId}
          data-glyph-id={rAnchor.glyphId}
          data-anchor={rAnchor.anchorRole}
        >
          <path
            d={rAnchor.glyph.ivoryPath}
            fill={HERO_M02_REST.fills.ivory}
            fillRule="evenodd"
            data-r-morph-path="true"
          />
        </g>
      </g>
    </svg>
  );
}
