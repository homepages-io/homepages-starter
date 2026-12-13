// The photographs' null-state mark, the kind glyph `MediaPlaceholder` sets over an empty photo
// box: Lucide's `images` geometry (ISC), the same mark the library's site templates draw there,
// inline because the template carries no icon dependency. Stroked in `currentColor`, so the
// box's own muted text colour tints it; inline SVG so the PDF keeps it as vector.
export function PhotosGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M18 22H4a2 2 0 0 1-2-2V6" />
      <path d="m22 13-1.296-1.296a2.41 2.41 0 0 0-3.408 0L11 18" />
      <circle cx="12" cy="8" r="2" />
      <rect width="16" height="16" x="6" y="2" rx="2" />
    </svg>
  );
}
