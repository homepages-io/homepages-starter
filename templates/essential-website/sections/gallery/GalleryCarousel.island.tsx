"use client";

// The gallery strip, its title row and the two dialogs it opens: the full gallery sheet
// and the fullscreen viewer. One island, because the strip, its pagination and both
// dialogs read one carousel position and one open-dialog state.

import {
  bindItems,
  type IslandEditor,
  type ItemBinding,
  Slot,
  type SlotBinding,
  type SlotBindingMap,
  useEditor,
} from "@homepages/concrete";
import useEmblaCarousel, { type EmblaViewportRefType } from "embla-carousel-react";
import { motion, useReducedMotion } from "motion/react";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";

import { AnimatedWords } from "@/components/AnimatedWords";
import { carouselWheelPlugin } from "@/lib/carousel-wheel-plugin";
import { getButtonDelay, LINE_FADE_SECONDS } from "@/lib/motion-timeline";
import { type RevealPhase, useRevealPhase } from "@/lib/reveal-phase";
import { useSlideSnap } from "./components/FullWidthViewer";
import { GalleryDialogs } from "./components/GalleryDialogs";
import { GalleryProgress } from "./components/GalleryProgress";
import { GallerySlides } from "./components/GallerySlides";
import type { Gallery } from "./section";

export const editor = { live: true } satisfies IslandEditor;

export type GalleryBindings = SlotBindingMap<typeof Gallery.schema>;
export type PhotoRow = GalleryBindings["photos"] extends SlotBinding<infer Data> ? ItemBinding<Data> : never;

/** The strip carousel's position and its controls, read by the slides and both paginations. */
export type Strip = {
  viewportRef: EmblaViewportRefType;
  active: number;
  scrollTo: (index: number) => void;
  scrollPrevious: () => void;
  scrollNext: () => void;
};

const FADE_BASE =
  "transition-[opacity,transform] duration-[0.35s] ease-[cubic-bezier(0.25,0.1,0.25,1)] motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none";
const FADE_HIDDEN = "translate-y-2 opacity-0";
const FADE_SHOWN = "translate-y-0 opacity-100";

/** The strip's fade on view, keyed to the title's reveal phase; nothing in the static frame. */
function fadeIn(phase: RevealPhase, extra: string): string {
  if (phase === "static") return "";
  return `${FADE_BASE} ${extra} ${phase === "shown" ? FADE_SHOWN : FADE_HIDDEN}`;
}

export default function GalleryCarousel({ bindings }: { bindings: GalleryBindings }): ReactNode {
  const photos = bindings.photos;
  const rows = bindItems(photos);
  const strip = useStrip(photos.id);
  const fullscreenMobile = useNarrowCanvas();
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion() === true;
  const revealPhase = useRevealPhase(rootRef, reduceMotion);
  const shown = revealPhase !== "hidden";
  const animatingIn = revealPhase === "shown" && !reduceMotion;

  // Opening the viewer from the sheet replaces the sheet; the two never stack.
  const openViewer = useCallback((index: number | null): void => {
    if (index !== null) setGalleryOpen(false);
    setViewerIndex(index);
  }, []);

  return (
    <div ref={rootRef} className="flex w-full flex-col gap-6">
      <div className="flex w-full flex-col gap-6 lg:gap-8">
        <div className="mx-auto flex w-full max-w-[95rem] items-center justify-between lg:px-4 bp1440:px-5 bp1920:px-0">
          <Slot.Text slot={bindings.section_title} as="h2" className="text-title font-medium leading-[1.2] tracking-[-0.01em] lg:text-[2.5rem] lg:tracking-[-0.025rem] bp1440:text-[3.375rem] bp1440:tracking-[-0.03375rem]">
            <AnimatedWords value={bindings.section_title.value} phase={revealPhase} reduceMotion={reduceMotion} />
          </Slot.Text>
          <motion.div
            initial={false}
            animate={{ opacity: shown ? 1 : 0, y: shown ? 0 : 6 }}
            transition={
              animatingIn
                ? { duration: LINE_FADE_SECONDS, delay: getButtonDelay(0, 1), ease: "easeOut" }
                : { duration: 0 }
            }
          >
            <GalleryDialogs
              title={bindings.section_title}
              rows={rows}
              fullscreenMobile={fullscreenMobile}
              galleryOpen={galleryOpen}
              onGalleryOpenChange={setGalleryOpen}
              viewerIndex={viewerIndex}
              openViewer={openViewer}
            />
          </motion.div>
        </div>

        <GallerySlides
          className={fadeIn(revealPhase, "delay-[80ms]")}
          photos={photos}
          rows={rows}
          strip={strip}
          onOpen={openViewer}
        />
      </div>

      {rows.length > 0 ? <GalleryProgress active={strip.active} count={rows.length} /> : null}
    </div>
  );
}

/** The looping strip carousel; in the editor it follows the photo row the user selects. */
function useStrip(photosId: string): Strip {
  const [viewportRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "center",
    containScroll: false,
    slides: ".gallery-carousel-slide",
    duration: 20,
  }, [carouselWheelPlugin()]);
  const [active, setActive] = useState(0);
  const { selection } = useEditor();

  useSlideSnap(emblaApi);

  useEffect(() => {
    if (!emblaApi) return undefined;

    const sync = (): void => setActive(emblaApi.selectedScrollSnap());
    sync();
    emblaApi.on("select", sync).on("reInit", sync);

    return () => {
      emblaApi.off("select", sync).off("reInit", sync);
    };
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    if (selection?.kind !== "slot" || selection.slotId !== photosId) return;
    if (selection.itemIndex === undefined) return;

    emblaApi.scrollTo(selection.itemIndex);
  }, [emblaApi, photosId, selection]);

  const scrollTo = useCallback((index: number): void => {
    emblaApi?.scrollTo(index);
  }, [emblaApi]);
  const scrollPrevious = useCallback((): void => {
    emblaApi?.scrollPrev();
  }, [emblaApi]);
  const scrollNext = useCallback((): void => {
    emblaApi?.scrollNext();
  }, [emblaApi]);

  return { viewportRef, active, scrollTo, scrollPrevious, scrollNext };
}

/** True when the editor canvas frame is narrower than `lg` (1024px): the sheet then drops its desktop insets. */
function useNarrowCanvas(): boolean {
  const { inCanvas } = useEditor();
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    // editor-reason: the narrow scaled canvas needs the fullscreen gallery takeover to cover its visible frame.
    if (!inCanvas) {
      setNarrow(false);
      return undefined;
    }

    const frame = window.frameElement;
    if (!frame) return undefined;

    const update = (): void => setNarrow(frame.getBoundingClientRect().width < 1024);
    update();

    const parentWindow = frame.ownerDocument.defaultView;
    const observer = parentWindow?.ResizeObserver ? new parentWindow.ResizeObserver(update) : null;
    observer?.observe(frame);
    window.addEventListener("resize", update);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [inCanvas]);

  return narrow;
}
