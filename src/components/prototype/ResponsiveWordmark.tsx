import {
  WORDMARK_FILLS,
  type FoldedWordmarkComposition,
  type WordmarkComposition,
} from "@/lib/wordmark";

interface ResponsiveWordmarkProps {
  composition: WordmarkComposition | FoldedWordmarkComposition;
  className?: string;
  opticalOffsetPercent?: number;
}

export function ResponsiveWordmark({
  composition,
  className,
  opticalOffsetPercent = 0,
}: ResponsiveWordmarkProps) {
  const style =
    opticalOffsetPercent !== 0
      ? { transform: `translateX(${opticalOffsetPercent}%)` }
      : undefined;

  return (
    <svg
      viewBox={composition.viewBox}
      className={className}
      style={style}
      role="img"
      aria-label="HARDIK RANA"
      data-wordmark-id={composition.id}
    >
      {composition.instances.map((inst) => (
        <g
          key={inst.instanceId}
          transform={`translate(${inst.x}, ${inst.y})`}
          data-instance-id={inst.instanceId}
          data-glyph-id={inst.glyphId}
          data-anchor={inst.anchorRole ?? undefined}
          aria-hidden="true"
        >
          <path
            d={inst.glyph.ivoryPath}
            fill={WORDMARK_FILLS.ivory}
            fillRule={inst.glyph.hasCounter ? "evenodd" : undefined}
          />
          {inst.glyph.brassCrossbar ? (
            <rect
              x={inst.glyph.brassCrossbar.x}
              y={inst.glyph.brassCrossbar.y}
              width={inst.glyph.brassCrossbar.width}
              height={inst.glyph.brassCrossbar.height}
              fill={WORDMARK_FILLS.brass}
              data-accent="m02-crossbar"
            />
          ) : null}
        </g>
      ))}
    </svg>
  );
}
