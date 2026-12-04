const CHAPTER_IDS = ["top", "nuvora", "talkyy", "wordloom"] as const;

/**
 * Compute continuous chapter value [0..3] from actual DOM section positions
 * so material formations evolve smoothly across Hero -> Nuvora -> Talkyy -> Wordloom.
 */
export function measureContinuousChapterValue(): number {
  if (typeof window === "undefined") return 0;
  const readingY = window.innerHeight * 0.42;

  const tops: number[] = [];
  for (const id of CHAPTER_IDS) {
    const el = document.getElementById(id);
    if (!el) continue;
    tops.push(el.getBoundingClientRect().top);
  }

  if (tops.length < 2) return 0;

  for (let i = 0; i < tops.length - 1; i++) {
    const a = tops[i];
    const b = tops[i + 1];
    if (readingY <= b) {
      if (readingY <= a) return i;
      const span = Math.max(1, b - a);
      return i + Math.max(0, Math.min(1, (readingY - a) / span));
    }
  }
  return tops.length - 1;
}
