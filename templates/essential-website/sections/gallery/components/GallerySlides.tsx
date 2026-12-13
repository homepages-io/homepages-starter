"use client";

import { Slot } from "@homepages/concrete";
import type { ReactNode } from "react";

import { MediaPlaceholder, PhotosGlyph } from "@/components/MediaPlaceholder";
import expandIcon from "../assets/expand.svg";
import type { GalleryBindings, PhotoRow, Strip } from "../GalleryCarousel.island";
import { isPreloadNeighbor } from "../lib/preload-window";
import { DesktopControls } from "./DesktopControls";
import { MobilePagination } from "./MobilePagination";

/** The strip: one slide per photo, with the mobile counter and dots over it and the desktop arrows beside it. */
export function GallerySlides({
  className,
  photos,
  rows,
  strip,
  onOpen,
}: {
  className: string;
  photos: GalleryBindings["photos"];
  rows: readonly PhotoRow[];
  strip: Strip;
  onOpen: (index: number) => void;
}): ReactNode {
  return (
    <div className={`relative w-full lg:w-[100cqw] ${className}`}>
      <div ref={strip.viewportRef} className="w-full overflow-x-hidden">
        <Slot.List slot={photos} as="div" className="flex">
          {rows.length > 0 ? (
            rows.map((row, index) => (
              <GallerySlide
                key={row.index}
                row={row}
                eager={index === strip.active || isPreloadNeighbor(index, strip.active, rows.length)}
                onOpen={onOpen}
              />
            ))
          ) : (
            // No photos: one slide's box, centred like the active slide, inside the list
            // the editor adds to.
            <MediaPlaceholder
              icon={<PhotosGlyph />}
              label="Photos coming soon"
              className="concrete-image-frame mx-auto aspect-[296/367] w-full shrink-0 text-ink/40 lg:aspect-[853/480] lg:w-[clamp(53.3125rem,calc(100vw_-_10.6875rem),62.4375rem)] bp1440:aspect-[1140/640] bp1440:w-[71.25rem]"
            />
          )}
        </Slot.List>
      </div>

      {rows.length > 0 ? (
        <div className="pointer-events-none absolute inset-x-0 top-0 flex aspect-[296/367] flex-col items-center justify-between p-3 bp390:p-4 lg:hidden bp1440:hidden">
          <p className="self-end rounded-control bg-background px-3 py-1 text-small leading-[1.4]">
            {strip.active + 1} / {rows.length}
          </p>
          <MobilePagination count={rows.length} strip={strip} />
        </div>
      ) : null}

      {rows.length > 0 ? <DesktopControls onPrevious={strip.scrollPrevious} onNext={strip.scrollNext} /> : null}
    </div>
  );
}

function GallerySlide({ row, eager, onOpen }: {
  row: PhotoRow;
  /** The active slide or one of its preloaded neighbours: fetch the photo now, not on scroll. */
  eager: boolean;
  onOpen: (index: number) => void;
}): ReactNode {
  return (
    <Slot.Object
      slot={row}
      as="div"
      className="gallery-carousel-slide mr-3 flex min-w-0 shrink-0 grow-0 basis-full flex-col gap-3 lg:mr-3 lg:basis-[clamp(53.3125rem,calc(100vw_-_10.6875rem),62.4375rem)] bp1440:mr-3 bp1440:basis-[71.25rem] bp1440:gap-4"
    >
      <div className="group relative aspect-[296/367] w-full overflow-hidden lg:aspect-[853/480] lg:h-auto bp1440:aspect-[1140/640] bp1440:h-auto">
        <Slot.Image
          slot={row.photo}
          fit="cover"
          sizes="100vw"
          loading={eager ? "eager" : "lazy"}
          className="absolute inset-0 size-full object-cover"
        />
        <button
          type="button"
          aria-label={`Open photo ${row.index + 1} in full view`}
          onClick={() => onOpen(row.index)}
          className="absolute inset-0 z-[1] grid cursor-pointer place-items-center border-0 bg-transparent p-0 lg:inset-auto lg:top-1/2 lg:left-1/2 lg:size-12 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:rounded-control lg:bg-ink/20 lg:opacity-0 lg:transition-opacity lg:group-hover:opacity-100 lg:hover:bg-ink/40 lg:focus-visible:opacity-100 lg:focus-visible:outline lg:focus-visible:outline-1 lg:focus-visible:outline-offset-2 lg:focus-visible:outline-background"
        >
          <img src={expandIcon} alt="" aria-hidden="true" className="hidden size-6 lg:block" />
        </button>
      </div>
      <div className="flex flex-col gap-0">
        <Slot.Text slot={row.caption} as="p" className="w-fit max-w-full text-small leading-[1.4] bp1440:text-base" />
        {/* The description shows only in the viewer, which mounts on open; this hidden copy keeps the slot marked in the page. */}
        <Slot.Text slot={row.description} as="p" aria-hidden="true" className="hidden" />
      </div>
    </Slot.Object>
  );
}
