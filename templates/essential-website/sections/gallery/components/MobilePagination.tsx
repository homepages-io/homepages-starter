"use client";

import type { ReactNode } from "react";

import carouselArrowLeftIcon from "@/assets/carousel-arrow-left.svg";
import carouselArrowRightIcon from "@/assets/carousel-arrow-right.svg";
import type { Strip } from "../GalleryCarousel.island";
import { DOT_WINDOW, dotTrackOffsetRem, dotViewportWidthRem, dotWindowStart } from "../lib/dot-window";

/** From this many photos the dots, which then scroll, gain arrows either side. */
const ARROW_THRESHOLD = 6;

export function MobilePagination({ count, strip }: { count: number; strip: Strip }): ReactNode {
  const dots = <DotStrip count={count} active={strip.active} onSelect={strip.scrollTo} />;

  if (count < ARROW_THRESHOLD) return dots;

  return (
    <div className="pointer-events-auto flex h-4 items-center gap-2">
      <button type="button" aria-label="Previous photo" onClick={strip.scrollPrevious} className="grid size-4 shrink-0 place-items-center rounded-control text-background transition-colors hover:bg-background/10 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-background">
        <img src={carouselArrowLeftIcon} alt="" aria-hidden="true" className="size-4" />
      </button>
      {dots}
      <button type="button" aria-label="Next photo" onClick={strip.scrollNext} className="grid size-4 shrink-0 place-items-center rounded-control text-background transition-colors hover:bg-background/10 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-background">
        <img src={carouselArrowRightIcon} alt="" aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}

function DotStrip({ count, active, onSelect }: { count: number; active: number; onSelect: (index: number) => void }): ReactNode {
  const size = Math.min(count, DOT_WINDOW);
  const start = dotWindowStart(active, count, size);

  return (
    <div className="pointer-events-auto h-4 overflow-hidden" style={{ width: `${dotViewportWidthRem(size)}rem` }}>
      <div
        className="flex h-4 w-max items-center gap-2 transition-transform duration-300 ease-out motion-reduce:transition-none"
        style={{ transform: `translateX(-${dotTrackOffsetRem(start)}rem)` }}
      >
        {Array.from({ length: count }, (_, index) => (
          <button
            key={index}
            type="button"
            aria-label={`Go to photo ${index + 1}`}
            aria-current={index === active}
            onClick={() => onSelect(index)}
            className="grid h-4 w-1.5 shrink-0 place-items-center rounded-full focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-background"
          >
            <span className={`size-1.5 rounded-full ${index === active ? "bg-background" : "bg-background/30"}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
