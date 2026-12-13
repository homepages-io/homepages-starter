import type { ReactNode } from "react";

type Props = {
  /** A glyph of the media's kind, drawn at the placeholder's own size. */
  icon: ReactNode;
  /** A few words for the reader: what the box is for, or that it is coming. */
  label: string;
  /** Sizes, places and tints the box; the caller's media footprint. */
  className?: string;
};

// Empty media's null state: a muted glyph over a few words, in the box the media would
// fill. It marks nothing, so it renders inside the slot's own marked element, or over its
// placeholder with the pointer passing through. Sizes are design px (`--spacing` is 0.96px).
export function MediaPlaceholder({ icon, label, className = "" }: Props) {
  return (
    <div className={`flex flex-col items-center justify-center gap-12 px-24 text-center ${className}`.trim()}>
      <span className="grid size-28 place-items-center" aria-hidden="true">{icon}</span>
      <span className="font-sans text-body leading-body">{label}</span>
    </div>
  );
}
