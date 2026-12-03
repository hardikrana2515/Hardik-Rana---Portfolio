import { WORDMARK_FILLS, type WordmarkComposition } from "@/lib/wordmark";

interface WordmarkSpecimenProps {
  composition: WordmarkComposition;
  capHeightPx?: number;
  widthPx?: number;
  className?: string;
  highlightAnchors?: boolean;
  showConstructionOverlay?: boolean;
}

export function WordmarkSpecimen({
  composition,
  capHeightPx,
  widthPx,
  className,
  highlightAnchors = false,
  showConstructionOverlay = false,
}: WordmarkSpecimenProps) {
  const aspect = composition.totalWidth / composition.capHeight;

  let style: React.CSSProperties | undefined;
  if (capHeightPx !== undefined) {
    style = {
      height: `${capHeightPx}px`,
      width: `${(capHeightPx * aspect).toFixed(2)}px`,
    };
  } else if (widthPx !== undefined) {
    style = {
      width: `${widthPx}px`,
      height: `${(widthPx / aspect).toFixed(2)}px`,
    };
  }

  const paddingY = showConstructionOverlay ? 24 : 0;
  const viewBox = showConstructionOverlay
    ? `0 -${paddingY} ${composition.totalWidth} ${composition.capHeight + paddingY * 2}`
    : composition.viewBox;

  return (
    <svg
      viewBox={viewBox}
      style={style}
      className={className}
      role="img"
      aria-label={`HARDIK RANA wordmark (${composition.id})`}
      data-wordmark-id={composition.id}
    >
      {composition.instances.map((inst) => (
        <g
          key={inst.instanceId}
          transform={`translate(${inst.x}, ${inst.y})`}
          data-instance-id={inst.instanceId}
          data-glyph-id={inst.glyphId}
          data-anchor={inst.anchorRole ?? undefined}
        >
          <path
            d={inst.glyph.ivoryPath}
            fill={
              highlightAnchors && !inst.isOriginalAnchor
                ? "rgba(230, 224, 212, 0.35)"
                : WORDMARK_FILLS.ivory
            }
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
          {showConstructionOverlay ? (
            <>
              <rect
                x={0}
                y={0}
                width={inst.glyph.width}
                height={inst.glyph.height}
                fill="none"
                stroke={inst.isOriginalAnchor ? "#C7A66B" : "#9DBAC7"}
                strokeWidth="0.9"
                strokeDasharray={inst.isOriginalAnchor ? undefined : "3 2"}
              />
              <text
                x={2}
                y={-6}
                fill={inst.isOriginalAnchor ? "#C7A66B" : "#9DBAC7"}
                fontSize="10"
                fontFamily="monospace"
              >
                {inst.instanceId}
              </text>
            </>
          ) : null}
        </g>
      ))}
      {showConstructionOverlay ? (
        <>
          <line
            x1={0}
            y1={0}
            x2={composition.totalWidth}
            y2={0}
            stroke="#9BB68B"
            strokeWidth="0.9"
          />
          <line
            x1={0}
            y1={composition.capHeight}
            x2={composition.totalWidth}
            y2={composition.capHeight}
            stroke="#9BB68B"
            strokeWidth="0.9"
          />
        </>
      ) : null}
    </svg>
  );
}
