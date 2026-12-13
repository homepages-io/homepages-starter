"use client";

import { type ItemBinding, Slot } from "@homepages/concrete";
import { motion } from "motion/react";
import type { ReactNode } from "react";

import { getLineDelay, LINE_FADE_SECONDS } from "@/lib/motion-timeline";
import type { RevealPhase } from "@/lib/reveal-phase";
import playSmallIcon from "../assets/play-small.svg";
import type { VideoTour } from "../section";

type VideoRow = ItemBinding<typeof VideoTour.schema.slots.videos>;

type VideoThumbnailProps = {
  row: VideoRow;
  index: number;
  active: boolean;
  revealPhase: RevealPhase;
  reduceMotion: boolean;
  onSelect: (index: number) => void;
};

/** One row's tab in the strip: its poster and headline, the active one filling with the preview's progress. */
export function VideoThumbnail({
  row,
  index,
  active,
  revealPhase,
  reduceMotion,
  onSelect,
}: VideoThumbnailProps): ReactNode {
  return (
    <motion.button
      type="button"
      data-video-tab={index}
      aria-label={`${active ? "Current video" : "Play video"}: ${row.headline.value}`}
      onClick={() => onSelect(index)}
      initial={false}
      animate={{ opacity: revealPhase === "shown" ? 1 : 0, y: revealPhase === "shown" ? 0 : 6 }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { duration: LINE_FADE_SECONDS, delay: getLineDelay(index), ease: "easeOut" }
      }
      className="relative flex h-[4.75rem] w-[20.625rem] shrink-0 snap-start items-start justify-between overflow-hidden rounded-control bg-ink/40 p-2 text-left text-background transition-colors hover:bg-ink/60 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-background max-bp1440:lg:h-[4.6875rem] lg:w-full lg:snap-align-none"
    >
      {active ? (
        // The island writes the scale per frame; this is its first frame.
        <span
          aria-hidden="true"
          data-video-progress={index}
          className="absolute inset-y-0 left-0 z-0 w-full origin-left bg-ink"
          style={{ transform: "scaleX(0)" }}
        />
      ) : null}
      <div className="relative z-10 flex h-full min-w-0 flex-1 items-center gap-3 overflow-hidden">
        <div className="relative h-[3.786625rem] w-[5.5078125rem] shrink-0 overflow-hidden rounded-[0.1875rem] bg-ink/30">
          {/* The row's video as its poster still, and its marker: a click selects the video. */}
          <Slot.Image slot={row.video} alt="" frame={false} className="size-full object-cover" sizes="88px" maxRungWidth={192} />
        </div>
        <div className="flex h-full min-w-0 flex-1 flex-col justify-between text-small leading-[1.4] lg:flex-none lg:gap-[0.125rem] lg:w-[11.5rem] bp1440:w-[12.5rem]">
          <span className="whitespace-nowrap text-background/60 lg:text-[0.75rem] lg:tracking-[-0.0075rem] bp1440:text-small bp1440:tracking-normal">
            {active ? "Ready to Play" : "Play next"}
          </span>
          <Slot.Text
            slot={row.headline}
            as="span"
            className="line-clamp-2 w-full break-words text-background"
          />
          <Slot.Text slot={row.description} as="span" className="hidden" />
        </div>
      </div>
      <img src={playSmallIcon} alt="" aria-hidden="true" className="relative z-10 size-4 shrink-0 lg:size-6" />
    </motion.button>
  );
}
