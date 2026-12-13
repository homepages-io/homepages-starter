"use client";

import { type ItemBinding, Slot, type SlotBinding } from "@homepages/concrete";
import { type ReactNode, useLayoutEffect, useRef } from "react";

import { AnimatedWords } from "@/components/AnimatedWords";
import { useNativeCarouselTrackpad } from "@/lib/carousel-trackpad";
import type { RevealPhase } from "@/lib/reveal-phase";
import playIcon from "../assets/play.svg";
import type { VideoTour } from "../section";
import { VideoThumbnail } from "./VideoThumbnail";

type VideoRow = ItemBinding<typeof VideoTour.schema.slots.videos>;

/** The strip's height at each width, shared with its empty state (./VideoEmptyState.tsx). */
export const PREVIEW_HEIGHT_CLASS =
  "min-h-[calc(100cqw*522/294)] bp390:min-h-[calc(100cqw*630/357)] bp425:min-h-[43.75rem] bp512:min-h-[50rem] md:min-h-[53.125rem] lg:min-h-[calc(100cqw*9/16)] bp1440:min-h-[49.1875rem] bp1920:min-h-[58.75rem]";

type VideoPreviewProps = {
  previewRow: VideoRow;
  previewIndex: number;
  listBinding: SlotBinding<typeof VideoTour.schema.slots.videos>;
  rows: readonly VideoRow[];
  /** The row's one player (./VideoStage.tsx), drawn under the strip's gradients and copy. */
  stage: ReactNode;
  revealPhase: RevealPhase;
  reduceMotion: boolean;
  onPlay: (index?: number) => void;
  onSelect: (index: number) => void;
};

/** The strip: the active row's muted preview and copy, and the thumbnail list. */
export function VideoPreview({
  previewRow,
  previewIndex,
  listBinding,
  rows,
  stage,
  revealPhase,
  reduceMotion,
  onPlay,
  onSelect,
}: VideoPreviewProps): ReactNode {
  const trackRef = useRef<HTMLDivElement>(null);
  useNativeCarouselTrackpad(trackRef, rows.length > 1);

  // Below `lg` the thumbnails scroll sideways: the active one is brought to the start.
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const active = track.querySelector<HTMLElement>(`[data-video-tab="${previewIndex}"]`);
    if (!active) return;
    const trackRect = track.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();
    const inlineInset = Number.parseFloat(getComputedStyle(track).paddingLeft) || 0;
    track.scrollTo({
      left: track.scrollLeft + (activeRect.left - trackRect.left - inlineInset),
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [previewIndex, reduceMotion]);

  return (
    <div className={`relative grid w-full grid-cols-1 grid-rows-[auto_minmax(3.75rem,1fr)_auto] gap-4 overflow-hidden bg-ink p-4 max-lg:md:p-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:grid-rows-1 lg:items-end bp1440:p-8 bp1920:px-[11.25rem] bp1920:py-12 ${PREVIEW_HEIGHT_CLASS}`}>
      {stage}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 z-[1] h-[21.5403125rem] w-full bg-gradient-to-b from-ink/60 to-transparent mix-blend-multiply md:h-[21.25rem] lg:hidden"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 z-[1] h-[8.9024375rem] bg-gradient-to-b from-transparent to-ink/80 mix-blend-multiply md:h-[8.875rem] lg:h-[20.1875rem] bp1440:h-[28.125rem] bp1920:h-[28.75rem]"
      />
      <div className="pointer-events-none relative z-10 flex min-w-0 max-bp390:max-w-[16rem] flex-col gap-3 break-words text-background lg:max-w-[33.1875rem] max-bp1440:lg:gap-2 bp1440:max-w-[39.375rem]">
        <PreviewText
          slot={previewRow.headline}
          phase={revealPhase}
          reduceMotion={reduceMotion}
          className="w-full break-words text-[1.5rem] font-medium leading-[1.2] lg:text-[2rem] lg:tracking-[-0.02rem] bp1440:text-[3.375rem] bp1440:tracking-[-0.03375rem]"
        />
        <PreviewText
          slot={previewRow.description}
          phase={revealPhase}
          reduceMotion={reduceMotion}
          className="w-full break-words text-small leading-[1.4]"
        />
      </div>
      <button
        type="button"
        aria-label="Play video tour"
        onClick={() => onPlay()}
        className="relative z-10 grid size-[3.75rem] place-self-center place-items-center lg:absolute lg:left-1/2 lg:top-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2 rounded-control focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-background lg:size-[4.375rem] bp1440:size-[7.625rem]"
      >
        <img
          src={playIcon}
          alt=""
          aria-hidden="true"
          className="h-[2.54rem] w-[2rem] lg:h-[2.9633125rem] lg:w-[2.3276875rem] bp1440:h-[5.1646875rem] bp1440:w-[4.0568125rem]"
        />
      </button>
      <Slot.List
        slot={listBinding}
        as="div"
        className="relative z-10 min-w-0 w-full max-md:-mx-4 max-md:w-[calc(100%+2rem)] max-lg:md:-mx-5 max-lg:md:w-[calc(100%+2.5rem)] max-bp1440:lg:mx-0 lg:w-[20.625rem] bp1440:w-[21.875rem]"
      >
        <div
          ref={trackRef}
          className="flex gap-3 overflow-x-auto overflow-y-hidden overscroll-x-contain snap-x snap-mandatory max-md:px-4 max-md:scroll-px-4 max-lg:md:px-5 max-lg:md:scroll-px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-bp1440:lg:gap-2 lg:flex-col lg:overflow-visible lg:snap-none lg:px-0 lg:scroll-px-0"
        >
          {rows.map((row, index) => (
            <Slot.Object key={row.index} slot={row} as="div" className="contents">
              <VideoThumbnail
                row={row}
                index={index}
                active={index === previewIndex}
                revealPhase={revealPhase}
                reduceMotion={reduceMotion}
                onSelect={onSelect}
              />
            </Slot.Object>
          ))}
        </div>
      </Slot.List>
    </div>
  );
}

// The preview's copy of the active row sits outside every item object, so it is not
// selectable; the thumbnail strip carries the selectable copy.
function PreviewText({
  slot,
  phase,
  reduceMotion,
  className,
}: {
  slot: VideoRow["headline"] | VideoRow["description"];
  phase: RevealPhase;
  reduceMotion: boolean;
  className: string;
}): ReactNode {
  return (
    <Slot.Text slot={slot} as="p" hidden={!slot.present} selectable={false} className={className}>
      <AnimatedWords value={slot.value} phase={phase} reduceMotion={reduceMotion} />
    </Slot.Text>
  );
}
