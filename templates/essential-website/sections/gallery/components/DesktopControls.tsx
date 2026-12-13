"use client";

import type { ReactNode } from "react";

import carouselArrowLeftIcon from "@/assets/carousel-arrow-left.svg";
import carouselArrowRightIcon from "@/assets/carousel-arrow-right.svg";

/** From `lg` up, the strip's edge fades and its previous / next arrows. */
export function DesktopControls({ onPrevious, onNext }: { onPrevious: () => void; onNext: () => void }): ReactNode {
  return (
    <div className="pointer-events-none absolute inset-0 hidden lg:block bp1440:block">
      <div className="pointer-events-none absolute top-[-1.125rem] left-0 max-bp1440:h-[clamp(34.875rem,calc(13.4765625vw_+_26.25rem),37.03125rem)] max-bp1440:w-[4.589625rem] bg-gradient-to-r from-background to-transparent bp1440:!h-[45rem] bp1440:!w-[8.5625rem] bp1920:!w-[22.3125rem]" />
      <div className="pointer-events-none absolute top-[-1.125rem] right-0 max-bp1440:h-[clamp(34.875rem,calc(13.4765625vw_+_26.25rem),37.03125rem)] max-bp1440:w-[4.589625rem] bg-gradient-to-l from-background to-transparent bp1440:!h-[45rem] bp1440:!w-[8.5625rem] bp1920:!w-[22.3125rem]" />
      <button
        type="button"
        aria-label="Previous photo"
        onClick={onPrevious}
        className="pointer-events-auto absolute grid max-bp1440:top-[clamp(14.25rem,calc(16.015625vw_+_4rem),16.8125rem)] max-bp1440:left-[clamp(0rem,calc(5rem_-_6.25vw),1rem)] max-bp1440:size-6 place-items-center rounded-control bg-ink transition-colors hover:bg-ink/80 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink bp1440:!top-[19.0625rem] bp1440:!left-5 bp1440:flex bp1440:!size-8 bp1440:items-center bp1440:justify-center bp1920:!left-[1.75rem]"
      >
        <img src={carouselArrowLeftIcon} alt="" aria-hidden="true" className="max-bp1440:size-4 bp1440:!size-6" />
      </button>
      <button
        type="button"
        aria-label="Next photo"
        onClick={onNext}
        className="pointer-events-auto absolute grid max-bp1440:top-[clamp(14.25rem,calc(16.015625vw_+_4rem),16.8125rem)] max-bp1440:right-[clamp(0rem,calc(5rem_-_6.25vw),1rem)] max-bp1440:size-6 place-items-center rounded-control bg-ink transition-colors hover:bg-ink/80 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink bp1440:!top-[19.0625rem] bp1440:!right-5 bp1440:flex bp1440:!size-8 bp1440:items-center bp1440:justify-center bp1920:!right-[1.75rem]"
      >
        <img src={carouselArrowRightIcon} alt="" aria-hidden="true" className="max-bp1440:size-4 bp1440:!size-6" />
      </button>
    </div>
  );
}
