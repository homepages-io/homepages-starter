import type { ReactNode } from "react";

type Props = {
  /** A glyph of the media's kind, drawn at the placeholder's own size. */
  icon: ReactNode;
  /** A few words for the visitor: what the box is for, or that it is coming. */
  label: string;
  /** Sizes, places and tints the box; the caller's media footprint. */
  className?: string;
};

// Empty media's null state: a muted glyph over a few words, in
// the box the media would fill. It marks nothing, so it renders inside the slot's own
// marked element, or over its placeholder with the pointer passing through.
export function MediaPlaceholder({ icon, label, className = "" }: Props): ReactNode {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 px-6 text-center ${className}`.trim()}>
      <span className="grid size-7 place-items-center" aria-hidden="true">{icon}</span>
      <span className="text-small leading-[1.4]">{label}</span>
    </div>
  );
}

// The kinds' glyphs, stroked in `currentColor` so the placeholder's text colour tints them.
function Glyph({ children }: { children: ReactNode }): ReactNode {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="size-7">
      {children}
    </svg>
  );
}

export function PhotosGlyph(): ReactNode {
  return (
    <Glyph>
      <rect x="3" y="4" width="18" height="16" rx="1.5" />
      <circle cx="8.5" cy="9.5" r="1.75" />
      <path d="m21 16-5-5-9 9" />
    </Glyph>
  );
}

export function VideoGlyph(): ReactNode {
  return (
    <Glyph>
      <rect x="2.5" y="5" width="19" height="14" rx="1.5" />
      <path d="m10 9.5 4.5 2.5-4.5 2.5z" />
    </Glyph>
  );
}

export function TourGlyph(): ReactNode {
  return (
    <Glyph>
      <path d="M12 2.75 20 7v10l-8 4.25L4 17V7z" />
      <path d="m4 7 8 4.25L20 7" />
      <path d="M12 11.25v10" />
    </Glyph>
  );
}

export function FloorPlanGlyph(): ReactNode {
  return (
    <Glyph>
      <rect x="3" y="3" width="18" height="18" rx="1" />
      <path d="M3 12h7M14 12h7M12 3v5M12 16v5" />
    </Glyph>
  );
}
