// The back cover's own glyphs, inline so they take `currentColor` and print as vector.

type GlyphProps = { className?: string };

/** An empty portrait's mark: Lucide's `user` geometry (ISC). */
export function PersonGlyph({ className }: GlyphProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" className={className}>
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

/** The arrow after the QR card's printed link: the design's own up-right arrow, its geometry verbatim. */
export function LinkArrowIcon({ className }: GlyphProps) {
  return (
    <svg viewBox="0 0 9.17128 9.17128" fill="none" stroke="currentColor" strokeWidth="0.668739" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" className={className}>
      <path d="M2.67496 2.67496H6.49632V6.49632" />
      <path d="M2.67496 6.49632L6.49632 2.67496" />
    </svg>
  );
}
