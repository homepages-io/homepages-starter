"use client";

// The fullscreen viewer: a looping carousel of the photos with their captions, its chrome
// shown while a mouse is over the photo or toggled by a tap. `useSlideSnap` here also
// drives the strip in ../GalleryCarousel.island.tsx.

import useEmblaCarousel, { type UseEmblaCarouselType } from "embla-carousel-react";
import { type MouseEvent as ReactMouseEvent, type ReactNode, useCallback, useEffect, useRef, useState } from "react";

import carouselArrowLeftIcon from "@/assets/carousel-arrow-left.svg";
import carouselArrowRightIcon from "@/assets/carousel-arrow-right.svg";
import { carouselWheelPlugin } from "@/lib/carousel-wheel-plugin";
import type { PhotoRow } from "../GalleryCarousel.island";
import { closesViewer } from "../lib/backdrop-close";
import { dragTarget } from "../lib/drag-target";
import { isPreloadNeighbor } from "../lib/preload-window";
import { CHROME_FADE } from "../lib/viewer-motion";
import { ViewerChrome } from "./ViewerChrome";
import { ViewerSlide } from "./ViewerSlide";

const SLIDE_DURATION = 20;

type EmblaApi = UseEmblaCarouselType[1];
type Point = { x: number; y: number };

export function FullWidthViewer({
  rows,
  startIndex,
  onClose,
}: {
  rows: readonly PhotoRow[];
  startIndex: number;
  onClose: () => void;
}): ReactNode {
  const viewer = useViewer(startIndex);
  const pointerType = useRef("");

  function handleBackgroundClick(event: ReactMouseEvent<HTMLDivElement>): void {
    if (!closesViewer(event.target instanceof Element ? event.target : null)) return;
    onClose();
  }

  // A tap on the photo toggles the chrome; a mouse shows it by hovering instead (ViewerSlide).
  function handleViewportClick(event: ReactMouseEvent<HTMLDivElement>): void {
    if (pointerType.current !== "touch") return;
    const target = event.target instanceof Element ? event.target : null;
    if (!target?.closest(".gallery-viewer-frame")) return;
    if (target.closest(".gallery-viewer-caption")) return;
    viewer.toggleChrome();
  }

  return (
    <div
      className="relative h-full min-h-0 w-full overflow-hidden bg-ink lg:flex lg:items-stretch lg:bg-transparent"
      onClick={handleBackgroundClick}
    >
      <ViewerSideControl direction="previous" onClick={viewer.scrollPrevious} />

      <div className="relative h-full min-h-0 w-full lg:min-w-0 lg:flex-1 lg:flex lg:flex-col lg:py-5">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[1] lg:hidden ${CHROME_FADE} ${viewer.chrome ? "opacity-100" : "opacity-0"}`}
        >
          <div className="absolute inset-x-0 top-0 h-[4.5rem] bg-gradient-to-b from-ink/60 to-transparent mix-blend-multiply" />
          <div className="absolute inset-x-0 bottom-0 h-[12.5rem] bg-gradient-to-t from-ink/60 to-transparent mix-blend-multiply" />
        </div>

        <div
          ref={viewer.viewportRef}
          className="absolute inset-0 z-0 overflow-hidden lg:relative lg:min-h-0 lg:flex-1 lg:left-1/2 lg:w-screen lg:-translate-x-1/2"
          onPointerDownCapture={(event) => { pointerType.current = event.pointerType; }}
          onClick={handleViewportClick}
        >
          <div className="flex h-full w-full">
            {rows.map((row, index) => (
              <ViewerSlide
                key={row.index}
                row={row}
                active={index === viewer.active}
                preload={isPreloadNeighbor(index, viewer.active, rows.length)}
                chrome={viewer.chrome}
                moving={viewer.moving}
                reduceMotion={viewer.reduceMotion}
                onMouseChromeChange={viewer.setChrome}
              />
            ))}
          </div>
        </div>

        <ViewerChrome count={rows.length} active={viewer.active} chrome={viewer.chrome} onClose={onClose} />
      </div>

      <ViewerSideControl direction="next" onClick={viewer.scrollNext} />
    </div>
  );
}

function ViewerSideControl({ direction, onClick }: { direction: "previous" | "next"; onClick: () => void }): ReactNode {
  const isPrevious = direction === "previous";
  const icon = isPrevious ? carouselArrowLeftIcon : carouselArrowRightIcon;

  return (
    <div className="relative z-10 hidden shrink-0 items-center max-bp1440:pl-4 max-bp1440:pr-4 lg:flex bp1440:!pl-5 bp1440:!pr-5 bp1920:!pl-12 bp1920:!pr-12">
      <button
        type="button"
        aria-label={`${isPrevious ? "Previous" : "Next"} photo`}
        onClick={(event) => {
          event.stopPropagation();
          onClick();
        }}
        className="grid max-bp1440:size-6 bp1440:size-8 shrink-0 place-items-center rounded-control bg-ink transition-colors hover:bg-ink/80 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        <img src={icon} alt="" aria-hidden="true" className="max-bp1440:size-4 bp1440:size-6" />
      </button>
    </div>
  );
}

/**
 * The viewer's state: the active photo, whether the chrome shows, and whether a slide is
 * still moving (a caption only animates once its slide has landed). Arrow keys page.
 */
function useViewer(startIndex: number): {
  viewportRef: UseEmblaCarouselType[0];
  active: number;
  chrome: boolean;
  moving: boolean;
  reduceMotion: boolean;
  scrollPrevious: () => void;
  scrollNext: () => void;
  toggleChrome: () => void;
  setChrome: (visible: boolean, position?: Point) => void;
} {
  const reduceMotion = usePrefersReducedMotion();
  const [viewportRef, emblaApi] = useEmblaCarousel({
    loop: true,
    startIndex,
    align: "center",
    duration: reduceMotion ? 0 : SLIDE_DURATION,
  }, [carouselWheelPlugin()]);
  useSlideSnap(emblaApi);
  const [active, setActive] = useState(startIndex);
  const [chrome, setChromeState] = useState(false);
  const [moving, setMoving] = useState(false);
  const mousePosition = useRef<Point | null>(null);

  useEffect(() => {
    if (!emblaApi) return undefined;

    const doc = emblaApi.rootNode().ownerDocument;
    let dragging = false;
    const syncMovement = (): void => {
      const slide = emblaApi.slideNodes()[emblaApi.selectedScrollSnap()];
      if (!slide) return;
      const inMotion = dragging || Math.abs(offCentre(emblaApi, slide)) > 1;
      setMoving(inMotion);
      if (inMotion || !mousePosition.current) return;

      // A slide can move under a stationary mouse. Hit-test its painted image
      // at the final position instead of relying on an earlier hover event.
      const frame = slide.querySelector(".gallery-viewer-frame");
      const target = doc.elementFromPoint(mousePosition.current.x, mousePosition.current.y);
      setChromeState(!!frame && !!target && frame.contains(target));
    };
    const sync = (): void => {
      setActive(emblaApi.selectedScrollSnap());
      syncMovement();
    };
    const rememberPointer = (event: PointerEvent): void => {
      mousePosition.current = event.pointerType === "mouse"
        ? { x: event.clientX, y: event.clientY }
        : null;
    };
    const startDrag = (): void => {
      dragging = true;
      setMoving(true);
    };
    const endDrag = (): void => {
      dragging = false;
      syncMovement();
    };
    sync();
    emblaApi.on("select", sync).on("reInit", sync)
      .on("scroll", syncMovement).on("settle", syncMovement)
      .on("pointerDown", startDrag).on("pointerUp", endDrag);
    doc.addEventListener("pointermove", rememberPointer, { passive: true });
    doc.addEventListener("pointerdown", rememberPointer, { passive: true });

    return () => {
      emblaApi.off("select", sync).off("reInit", sync)
        .off("scroll", syncMovement).off("settle", syncMovement)
        .off("pointerDown", startDrag).off("pointerUp", endDrag);
      doc.removeEventListener("pointermove", rememberPointer);
      doc.removeEventListener("pointerdown", rememberPointer);
    };
  }, [emblaApi]);

  const scrollPrevious = useCallback((): void => {
    emblaApi?.scrollPrev();
  }, [emblaApi]);
  const scrollNext = useCallback((): void => {
    emblaApi?.scrollNext();
  }, [emblaApi]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        scrollPrevious();
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        scrollNext();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [scrollNext, scrollPrevious]);

  const toggleChrome = useCallback((): void => {
    mousePosition.current = null;
    setChromeState((open) => !open);
  }, []);
  const setChrome = useCallback((visible: boolean, position?: Point): void => {
    mousePosition.current = position ?? null;
    setChromeState(visible);
  }, []);

  return { viewportRef, active, chrome, moving, reduceMotion, scrollPrevious, scrollNext, setChrome, toggleChrome };
}

function usePrefersReducedMotion(): boolean {
  const [reduce, setReduce] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = (): void => setReduce(media.matches);
    media.addEventListener("change", sync);

    return () => media.removeEventListener("change", sync);
  }, []);

  return reduce;
}

/** How far a slide's centre sits from the viewport's, in px. */
function offCentre(emblaApi: NonNullable<EmblaApi>, slide: HTMLElement): number {
  const viewportRect = emblaApi.rootNode().getBoundingClientRect();
  const slideRect = slide.getBoundingClientRect();
  return slideRect.left + slideRect.width / 2 - viewportRect.left - viewportRect.width / 2;
}

/**
 * The snap both carousels share: a released drag lands on `dragTarget`'s slide, and a
 * centred snap's sub-pixel tail is completed without interrupting a drag.
 */
export function useSlideSnap(emblaApi: EmblaApi): void {
  useEffect(() => {
    if (!emblaApi) return undefined;
    const viewport = emblaApi.rootNode();
    const ownerDocument = viewport.ownerDocument;
    let drag: { x: number; index: number; distance: number } | undefined;
    const clientX = (event: MouseEvent | TouchEvent): number | undefined =>
      "changedTouches" in event ? event.changedTouches[0]?.clientX : event.clientX;
    const start = (event: MouseEvent | TouchEvent): void => {
      const x = clientX(event);
      if (x !== undefined) drag = { x, index: emblaApi.selectedScrollSnap(), distance: 0 };
    };
    const release = (event: MouseEvent | TouchEvent): void => {
      const x = clientX(event);
      if (drag && x !== undefined) drag.distance = x - drag.x;
    };
    const snap = (): void => {
      if (!drag) return;
      const slides = emblaApi.slideNodes();
      const slideWidth = slides[drag.index]?.getBoundingClientRect().width ?? 0;
      emblaApi.scrollTo(dragTarget(
        drag.index, drag.distance, slideWidth, slides.length, emblaApi.internalEngine().options.loop,
      ));
      drag = undefined;
    };
    viewport.addEventListener("mousedown", start, true);
    viewport.addEventListener("touchstart", start, true);
    ownerDocument.addEventListener("mouseup", release, true);
    ownerDocument.addEventListener("touchend", release, true);
    emblaApi.on("pointerUp", snap);
    return () => {
      viewport.removeEventListener("mousedown", start, true);
      viewport.removeEventListener("touchstart", start, true);
      ownerDocument.removeEventListener("mouseup", release, true);
      ownerDocument.removeEventListener("touchend", release, true);
      emblaApi.off("pointerUp", snap);
    };
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return undefined;
    let dragging = false;
    let finishedSnap: number | null = null;
    let finishing = false;

    const finish = (): void => {
      if (dragging || finishing) return;
      const selected = emblaApi.selectedScrollSnap();
      if (finishedSnap === selected) return;
      const slide = emblaApi.slideNodes()[selected];
      if (!slide) return;
      if (Math.abs(offCentre(emblaApi, slide)) > 1) return;
      finishedSnap = selected;
      finishing = true;
      emblaApi.scrollTo(selected, true);
      finishing = false;
    };
    const startDrag = (): void => {
      dragging = true;
      finishedSnap = null;
    };
    const endDrag = (): void => {
      dragging = false;
      finish();
    };
    emblaApi.on("scroll", finish).on("pointerDown", startDrag).on("pointerUp", endDrag);
    return () => {
      emblaApi.off("scroll", finish).off("pointerDown", startDrag).off("pointerUp", endDrag);
    };
  }, [emblaApi]);
}
