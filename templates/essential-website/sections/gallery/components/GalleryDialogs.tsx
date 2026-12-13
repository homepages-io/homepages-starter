"use client";

import * as Dialog from "@radix-ui/react-dialog";
import type { ReactNode } from "react";

import { ArrowLoop } from "@/components/ArrowLoop";
import seeAllArrow from "../assets/see-all-arrow.svg";
import type { GalleryBindings, PhotoRow } from "../GalleryCarousel.island";
import { FullGalleryDialog } from "./FullGalleryDialog";
import { FullWidthViewer } from "./FullWidthViewer";

/** The "See all" trigger with the full gallery sheet it opens, and the fullscreen viewer. */
export function GalleryDialogs({
  title,
  rows,
  fullscreenMobile,
  galleryOpen,
  onGalleryOpenChange,
  viewerIndex,
  openViewer,
}: {
  title: GalleryBindings["section_title"];
  rows: readonly PhotoRow[];
  fullscreenMobile: boolean;
  galleryOpen: boolean;
  onGalleryOpenChange: (open: boolean) => void;
  viewerIndex: number | null;
  openViewer: (index: number | null) => void;
}): ReactNode {
  const closeViewer = (): void => openViewer(null);

  return (
    <>
      <Dialog.Root open={galleryOpen} onOpenChange={onGalleryOpenChange}>
        <Dialog.Trigger
          type="button"
          disabled={rows.length === 0}
          className="group flex shrink-0 items-center gap-2 rounded-control disabled:opacity-40 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-muted"
        >
          <span className="text-small font-medium leading-[1.4] bp1440:text-base">
            <span className="lg:hidden">See all</span>
            <span className="hidden lg:inline">See all Photos</span>
          </span>
          <span className="flex size-6 shrink-0 items-center justify-center">
            <ArrowLoop src={seeAllArrow} className="h-[0.7067rem] w-[0.9375rem]" />
          </span>
        </Dialog.Trigger>
        <FullGalleryDialog title={title} rows={rows} fullscreenMobile={fullscreenMobile} onOpen={openViewer} />
      </Dialog.Root>

      <Dialog.Root
        open={viewerIndex !== null}
        onOpenChange={(open) => {
          if (!open) openViewer(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[60] bg-ink/60 backdrop-blur-[0.625rem]" />
          <Dialog.Content
            aria-describedby={undefined}
            className="fixed inset-0 z-[70] flex max-h-none w-full max-w-none flex-col overflow-hidden border-0 bg-transparent p-0 text-background shadow-none outline-none"
          >
            <Dialog.Title className="sr-only">Photo viewer</Dialog.Title>
            {viewerIndex !== null ? (
              <FullWidthViewer rows={rows} startIndex={viewerIndex} onClose={closeViewer} />
            ) : null}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
