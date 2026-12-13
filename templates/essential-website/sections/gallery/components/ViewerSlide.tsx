"use client";

import { Slot } from "@homepages/concrete";
import type { ReactNode } from "react";

import type { PhotoRow } from "../GalleryCarousel.island";
import { CHROME_FADE } from "../lib/viewer-motion";
import { ViewerCopy } from "./ViewerCopy";

/**
 * One viewer photo, contained, with its caption band laid over the painted image (the
 * frame shrinks to the image: styles.css). A mouse entering the photo shows the chrome.
 */
export function ViewerSlide({
  row,
  active,
  preload,
  chrome,
  moving,
  reduceMotion,
  onMouseChromeChange,
}: {
  row: PhotoRow;
  active: boolean;
  /** A neighbour of the active slide: fetch its photo before the swipe reaches it. */
  preload: boolean;
  chrome: boolean;
  moving: boolean;
  reduceMotion: boolean;
  onMouseChromeChange: (visible: boolean, position?: { x: number; y: number }) => void;
}): ReactNode {
  return (
    <div className="relative flex h-full min-w-0 shrink-0 grow-0 basis-full items-center justify-center">
      <div className="contents lg:block lg:absolute lg:inset-y-0 lg:inset-x-14 bp1440:inset-x-18 bp1920:inset-x-32">
        <div className="gallery-viewer-media relative flex h-full min-h-0 w-full min-w-0 items-center justify-center overflow-hidden lg:absolute lg:inset-0">
          <div
            className="gallery-viewer-frame"
            onPointerEnter={(event) => {
              if (active && event.pointerType === "mouse") {
                onMouseChromeChange(true, { x: event.clientX, y: event.clientY });
              }
            }}
            onPointerLeave={(event) => {
              if (active && event.pointerType === "mouse") {
                onMouseChromeChange(false, { x: event.clientX, y: event.clientY });
              }
            }}
          >
            <Slot.Image
              slot={row.photo}
              frame={false}
              fit="contain"
              sizes="100vw"
              loading={active || preload ? "eager" : "lazy"}
              selectable={false}
              className="bg-transparent object-contain"
            />
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 bottom-0 z-1 h-40 bg-linear-to-t from-ink/80 to-transparent mix-blend-multiply ${CHROME_FADE} ${chrome ? "opacity-100" : "opacity-0"}`}
            />
            <div
              aria-hidden={!active || !chrome}
              className={`gallery-viewer-caption absolute inset-x-0 bottom-0 z-10 flex w-full min-w-0 flex-col items-start gap-3 px-4 pt-6 pb-6 md:px-5 lg:px-6 lg:pb-6 lg:pt-6 bp1440:px-8 bp1440:pb-8 bp1920:px-7 bp1920:pb-7 ${chrome && active ? "pointer-events-auto" : "pointer-events-none"}`}
            >
              <ViewerCopy row={row} active={active} chrome={chrome} moving={moving} reduceMotion={reduceMotion} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
