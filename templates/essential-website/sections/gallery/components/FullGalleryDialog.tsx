"use client";

import { Slot } from "@homepages/concrete";
import * as Dialog from "@radix-ui/react-dialog";
import { type CSSProperties, type ReactEventHandler, type ReactNode, useState } from "react";

import closeIcon from "@/assets/close.svg";
import type { GalleryBindings, PhotoRow } from "../GalleryCarousel.island";
import { cellSizes, mosaicRows } from "../lib/mosaic";

/** The full gallery sheet: every photo in the mosaic's rows, each opening the viewer. */
export function FullGalleryDialog({
  title,
  rows,
  fullscreenMobile,
  onOpen,
}: {
  title: GalleryBindings["section_title"];
  rows: readonly PhotoRow[];
  /** A narrow editor canvas: keep the mobile insets whatever the window's width. */
  fullscreenMobile: boolean;
  onOpen: (index: number) => void;
}): ReactNode {
  const contentClassName = fullscreenMobile
    ? "fixed inset-0 z-50 mx-auto w-full max-w-[95rem] flex flex-col gap-6 overflow-hidden bg-background px-3 pt-5 pb-0 text-ink bp390:px-4 bp390:pt-6 bp390:pb-0"
    : "fixed inset-0 z-50 mx-auto w-full max-w-[95rem] flex flex-col gap-6 overflow-hidden bg-background px-3 pt-5 pb-0 text-ink bp390:px-4 bp390:pt-6 bp390:pb-0 lg:gap-[0.625rem] lg:px-4 lg:pt-6 bp1440:!px-5 bp1440:!pt-5 bp1440:gap-8 bp1920:!px-8 bp1920:!pt-8 bp1920:gap-8";

  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/60 backdrop-blur-[0.625rem]" />
      <Dialog.Content aria-describedby={undefined} className={contentClassName}>
        <div className="flex h-6 shrink-0 items-center justify-between lg:h-12 bp1440:h-[4.0625rem] bp1440:items-start">
          <Dialog.Title className="text-subtitle font-medium leading-[1.3] lg:text-[2.5rem] lg:leading-[1.2] lg:tracking-[-0.025rem] bp1440:text-[3.375rem] bp1440:leading-[1.2] bp1440:tracking-[-0.03375rem]">
            <Slot.Text slot={title} as="span" /> ({rows.length})
          </Dialog.Title>
          <Dialog.Close type="button" aria-label="Close the gallery" className="grid size-6 shrink-0 place-items-center rounded-control focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink lg:size-8">
            <img src={closeIcon} alt="" aria-hidden="true" className="size-full" />
          </Dialog.Close>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto max-bp390:pb-5 bp390:max-bp1440:pb-6 bp1440:max-bp1920:pb-5 bp1920:pb-8 bp1280:gap-3">
          {mosaicRows(rows).map((group) => (
            <MosaicRow key={group[0]!.index} group={group} onOpen={onOpen} />
          ))}
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  );
}

function MosaicRow({ group, onOpen }: { group: readonly PhotoRow[]; onOpen: (index: number) => void }): ReactNode {
  const paired = group.length === 2;
  const [loadedRatios, setLoadedRatios] = useState<Record<string, number>>({});
  // A pair shares one aspect, the wider photo's: at equal column widths it is the shorter
  // one, so neither cell crops its photo taller than the row.
  const pairRatio = Math.max(...group.map((row) => {
    const photo = row.photo.value;
    const width = photo?.width ?? 0;
    const height = photo?.height ?? 0;
    return loadedRatios[photo?.url || ""] ?? (width > 0 && height > 0 ? width / height : 1);
  }));

  return (
    <div
      className={paired ? "contents md:grid md:w-full md:shrink-0 md:grid-cols-2 md:gap-2 bp1280:gap-3" : "contents"}
      style={paired ? { "--gallery-pair-ratio": pairRatio } as CSSProperties : undefined}
    >
      {group.map((row) => (
        <button
          key={row.index}
          type="button"
          aria-label={`Open photo ${row.index + 1}`}
          onClick={() => onOpen(row.index)}
          className={`relative flex w-full min-h-0 min-w-0 shrink-0 items-center justify-center overflow-hidden focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-[-0.1875rem] focus-visible:outline-ink ${
            paired ? "md:aspect-(--gallery-pair-ratio) md:max-h-photo-pair" : ""
          }`}
        >
          <MosaicImage
            row={row}
            paired={paired}
            onLoad={paired ? (event) => {
              const { naturalWidth, naturalHeight } = event.currentTarget;
              if (!naturalWidth || !naturalHeight) return;
              const url = row.photo.value?.url || "";
              const ratio = naturalWidth / naturalHeight;
              setLoadedRatios((current) => current[url] === ratio ? current : { ...current, [url]: ratio });
            } : undefined}
          />
        </button>
      ))}
    </div>
  );
}

function MosaicImage({ row, paired, onLoad }: {
  row: PhotoRow;
  paired: boolean;
  onLoad?: ReactEventHandler<HTMLImageElement>;
}): ReactNode {
  return (
    <Slot.Image
      slot={row.photo}
      frame={false}
      fit="contain"
      sizes={cellSizes(paired)}
      loading="lazy"
      selectable={false}
      onLoad={onLoad}
      className={`pointer-events-none h-auto max-w-full max-h-photo object-contain ${
        paired ? "max-md:!w-auto md:absolute md:inset-0 md:h-full md:max-h-none md:object-cover" : "!w-auto"
      }`}
    />
  );
}
