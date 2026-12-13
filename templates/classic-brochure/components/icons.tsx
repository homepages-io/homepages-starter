// The glyphs more than one panel draws. Inline SVG stroked in `currentColor`, so the box's
// own text colour tints each and the PDF keeps it as vector.

type GlyphProps = { className?: string };

/** The photographs' null-state mark: Lucide's `images` geometry (ISC). */
export function PhotosGlyph({ className }: GlyphProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" className={className}>
      <path d="M18 22H4a2 2 0 0 1-2-2V6" />
      <path d="m22 13-1.296-1.296a2.41 2.41 0 0 0-3.408 0L11 18" />
      <circle cx="12" cy="8" r="2" />
      <rect width="16" height="16" x="6" y="2" rx="2" />
    </svg>
  );
}

/** The design's `icon/arrow`, set after a banner's line: an up-right arrow in a 14 box. */
export function ArrowIcon({ className }: GlyphProps) {
  return (
    <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.02" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" className={className}>
      <path d="M4.083 4.083h5.834v5.834" />
      <path d="M4.083 9.917 9.917 4.083" />
    </svg>
  );
}
