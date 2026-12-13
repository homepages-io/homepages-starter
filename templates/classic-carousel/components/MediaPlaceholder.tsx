import type { ReactNode } from "react";

type Props = {
  /** A glyph of the media's kind, drawn at the placeholder's own size. */
  icon: ReactNode;
  /** A few words for the reader: what the box is for, or that it is coming. */
  label: string;
  /** Sizes, places and tints the box; the caller's media footprint. */
  className?: string;
};

// Empty media's null state: a muted glyph over a few words, in
// the box the media would fill. It marks nothing, so it renders inside the slot's own
// marked element, or over its placeholder with the pointer passing through.
export function MediaPlaceholder({ icon, label, className = "" }: Props) {
  return (
    <div className={`flex flex-col items-center justify-center gap-[16px] px-[24px] text-center ${className}`.trim()}>
      <span className="grid size-[44px] place-items-center" aria-hidden="true">{icon}</span>
      <span className="text-base font-medium">{label}</span>
    </div>
  );
}
