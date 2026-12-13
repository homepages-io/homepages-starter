"use client";

// The desktop carousel's arrows over its edge fades, from lg. Positions are styles.css's
// (`.realtor-control`, `.realtor-edge-fade`), stepped with the card width.

import type { ReactNode } from "react";

import carouselArrowLeftIcon from "../assets/carousel-arrow-left.svg";
import carouselArrowRightIcon from "../assets/carousel-arrow-right.svg";

const CONTROL_CLASS =
  "realtor-control pointer-events-auto absolute grid place-items-center rounded-control bg-ink hover:bg-ink/80 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-default disabled:opacity-40";

const ARROW_CLASS = "max-bp1440:h-[0.3125rem] max-bp1440:w-2 bp1440:h-2 bp1440:w-3";

export function RealtorControls({
  canScrollPrevious,
  canScrollNext,
  onPrevious,
  onNext,
}: {
  canScrollPrevious: boolean;
  canScrollNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
}): ReactNode {
  return (
    <div className="pointer-events-none absolute inset-0 hidden lg:block">
      <div className="realtor-edge-fade pointer-events-none absolute left-0 bg-linear-to-r from-background to-background/0" />
      <div className="realtor-edge-fade pointer-events-none absolute right-0 bg-linear-to-l from-background to-background/0" />
      <button
        type="button"
        aria-label="Previous realtor"
        disabled={!canScrollPrevious}
        onClick={onPrevious}
        className={`${CONTROL_CLASS} realtor-control--previous`}
      >
        <span className="grid max-bp1440:size-4 place-items-center bp1440:size-6">
          <img src={carouselArrowLeftIcon} alt="" aria-hidden="true" className={ARROW_CLASS} />
        </span>
      </button>
      <button
        type="button"
        aria-label="Next realtor"
        disabled={!canScrollNext}
        onClick={onNext}
        className={`${CONTROL_CLASS} realtor-control--next`}
      >
        <span className="grid max-bp1440:size-4 place-items-center bp1440:size-6">
          <img src={carouselArrowRightIcon} alt="" aria-hidden="true" className={ARROW_CLASS} />
        </span>
      </button>
    </div>
  );
}
