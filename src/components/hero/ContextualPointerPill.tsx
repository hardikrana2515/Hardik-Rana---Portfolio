interface ContextualPointerPillProps {
  className?: string;
}

/**
 * Restrained floating pointer indicator (VIEW ->) shown only on desktop fine-pointer
 * hover over Project Index rows. Native cursor remains visible at all times.
 */
export function ContextualPointerPill({
  className,
}: ContextualPointerPillProps) {
  return (
    <div className={className} data-contextual-pill="true" aria-hidden="true">
      <span data-contextual-pill-text="true">VIEW</span>
      <span>→</span>
    </div>
  );
}
