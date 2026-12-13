"use client";

// The highlight cards: a static row, a phone carousel, or the full-bleed desktop carousel
// with arrows and edge fades, by count (../lib/highlight-carousel.ts). Selecting a card
// in the editor scrolls it into view.

import { bindItems, Image, Slot, useEditor } from "@homepages/concrete";
import { motion } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

import carouselArrowLeftIcon from "@/assets/carousel-arrow-left.svg";
import carouselArrowRightIcon from "@/assets/carousel-arrow-right.svg";
import { getButtonDelay, LINE_FADE_SECONDS } from "@/lib/motion-timeline";
import { useNativeCarouselTrackpad } from "@/lib/carousel-trackpad";
import type { RevealPhase } from "@/lib/reveal-phase";
import type { AmenitiesBindings } from "../AmenitiesMotion.island";
import {
  hasDesktopHighlightCarousel,
  highlightCarouselScrollState,
  isHighlightCarousel,
  shouldShowHighlightControls,
} from "../lib/highlight-carousel";
import { amenityStill } from "../lib/presentation";

const MOBILE_CAROUSEL_LIST_CLASS =
  "flex max-lg:w-[calc(100%+1.5rem)] max-lg:-mx-3 max-lg:px-3 max-lg:scroll-px-3 snap-x snap-mandatory gap-2 overflow-x-auto overflow-y-hidden overscroll-x-contain pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-lg:bp390:w-[calc(100%+2rem)] max-lg:bp390:-mx-4 max-lg:bp390:px-4 max-lg:bp390:scroll-px-4 max-lg:md:gap-3 max-lg:md:w-[calc(100%+2.5rem)] max-lg:md:-mx-5 max-lg:md:px-5 max-lg:md:scroll-px-5";

const DESKTOP_ROW_LIST_CLASS =
  "lg:mr-0 lg:w-full lg:flex-row lg:gap-3 lg:overflow-visible lg:pb-0 lg:snap-none";

const DESKTOP_CAROUSEL_LIST_CLASS =
  "lg:gap-3 lg:mr-0 lg:w-full lg:px-4 lg:scroll-pl-4 bp1440:px-5 bp1440:scroll-pl-5 bp1920:mr-0 bp1920:w-full bp1920:scroll-pl-[calc((100cqw-95rem)/2)] bp1920:px-[calc((100cqw-95rem)/2)]";

const STATIC_LIST_CLASS =
  "flex w-full flex-col gap-2 md:gap-3 lg:flex-row lg:gap-3";

const MOBILE_CAROUSEL_CARD_CLASS =
  "w-[calc(100%-2.375rem)] shrink-0 snap-start max-lg:bp390:w-[18.75rem] max-lg:bp512:w-[25rem] max-lg:md:w-[34.375rem]";

const DESKTOP_ROW_CARD_CLASS =
  "lg:w-auto lg:min-w-0 lg:flex-1 lg:snap-align-none";

// Interpolates the 420px card at 1440 to the 499px card at 1920.
const DESKTOP_CAROUSEL_CARD_CLASS =
  "lg:w-[18.75rem] bp1280:w-[22.5rem] bp1440:w-[clamp(26.25rem,calc(16.458333cqw+11.4375rem),31.1875rem)] bp1920:w-[31.1875rem]";

const STATIC_CARD_CLASS = "w-full lg:min-w-0 lg:flex-1";

type HighlightCarouselProps = {
  bindings: AmenitiesBindings;
  phase: RevealPhase;
  reduceMotion: boolean;
  copyLineCount: number;
  empty: boolean;
};

export function HighlightCarousel({
  bindings,
  phase,
  reduceMotion,
  copyLineCount,
  empty,
}: HighlightCarouselProps): ReactNode {
  const listRef = useRef<HTMLDivElement>(null);
  const rows = bindItems(bindings.highlight_features).filter(
    (row) => row.photo.present,
  );
  const isCarousel = isHighlightCarousel(rows.length);
  const desktopCarousel = hasDesktopHighlightCarousel(rows.length);
  const shown = phase !== "hidden";
  const animatingIn = phase === "shown" && !reduceMotion;
  const [scrollState, setScrollState] = useState({ scrollable: false, previous: false, next: false });
  const [showControls, setShowControls] = useState(true);
  const { selection } = useEditor();
  const selectedIndex = selection?.kind === "slot" && selection.slotId === bindings.highlight_features.id
    ? rows.findIndex((row) => row.index === selection.itemIndex)
    : -1;
  useNativeCarouselTrackpad(listRef, !empty && (isCarousel || desktopCarousel));

  const syncScrollState = useCallback((): void => {
    const node = listRef.current;
    if (!node) return;
    const nextState = highlightCarouselScrollState({
      scrollLeft: node.scrollLeft,
      clientWidth: node.clientWidth,
      scrollWidth: node.scrollWidth,
    });
    setScrollState(nextState);
    setShowControls(shouldShowHighlightControls(window.innerWidth, nextState.scrollable));
  }, []);

  useLayoutEffect(() => {
    if (!desktopCarousel) return undefined;
    const node = listRef.current;
    if (!node) return undefined;
    syncScrollState();
    node.addEventListener("scroll", syncScrollState, { passive: true });
    window.addEventListener("resize", syncScrollState);
    const observer = new ResizeObserver(syncScrollState);
    observer.observe(node);
    return () => {
      node.removeEventListener("scroll", syncScrollState);
      window.removeEventListener("resize", syncScrollState);
      observer.disconnect();
    };
  }, [desktopCarousel, empty, rows.length, syncScrollState]);

  useEffect(() => {
    if (selectedIndex < 0) return;
    listRef.current?.querySelectorAll("article")[selectedIndex]?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
      behavior: "auto",
    });
  }, [selectedIndex]);

  const scroll = useCallback((direction: "previous" | "next"): void => {
    const node = listRef.current;
    if (!node) return;
    const firstCard = node.querySelector<HTMLElement>("article")?.parentElement;
    const cardWidth = firstCard?.offsetWidth ?? 0;
    const gap = Number.parseFloat(
      getComputedStyle(node).columnGap || getComputedStyle(node).gap || "0",
    );
    const delta = direction === "next" ? cardWidth + gap : -(cardWidth + gap);
    node.scrollBy({ left: delta, behavior: "smooth" });
  }, []);

  function cardWidthClass(): string {
    if (desktopCarousel) {
      return `${MOBILE_CAROUSEL_CARD_CLASS} ${DESKTOP_CAROUSEL_CARD_CLASS}`;
    }
    if (isCarousel) {
      return `${MOBILE_CAROUSEL_CARD_CLASS} ${DESKTOP_ROW_CARD_CLASS}`;
    }
    if (rows.length === 1) return "w-full lg:max-w-[31.1875rem]";
    return STATIC_CARD_CLASS;
  }

  function listClass(): string {
    if (empty) return "hidden";
    if (desktopCarousel) {
      return `${MOBILE_CAROUSEL_LIST_CLASS} ${DESKTOP_CAROUSEL_LIST_CLASS} ${showControls ? "" : "lg:snap-none"}`.trim();
    }
    if (isCarousel) {
      return `${MOBILE_CAROUSEL_LIST_CLASS} ${DESKTOP_ROW_LIST_CLASS}`;
    }
    return STATIC_LIST_CLASS;
  }

  const imageSizes = desktopCarousel
    ? "(min-width:1920px) 31.1875rem, (min-width:1440px) clamp(26.25rem, calc(16.458333vw + 11.4375rem), 31.1875rem), (min-width:1280px) 22.5rem, (min-width:1024px) 18.75rem, 90vw"
    : isCarousel
      ? "(min-width:1024px) 33vw, 90vw"
      : "(min-width:1024px) 33vw, 100vw";

  const list = (
    <Slot.List slot={bindings.highlight_features} as="div" ref={listRef} className={listClass()}>
      {rows.map((row, index) => {
        const still = amenityStill(row.photo.value);
        return (
          <motion.div
            key={row.index}
            initial={false}
            animate={{ opacity: shown ? 1 : 0, y: shown ? 0 : 8 }}
            transition={
              animatingIn
                ? {
                    duration: LINE_FADE_SECONDS,
                    delay: getButtonDelay(index, copyLineCount) + 0.08,
                    ease: "easeOut",
                  }
                : { duration: 0 }
            }
            className={cardWidthClass()}
          >
            <Slot.Object slot={row} as="article" className="flex w-full flex-col gap-3">
              <div className="relative aspect-square w-full overflow-hidden">
                <Slot.Select slot={row.photo} as="span" className="sr-only">
                  {row.photo.value}
                </Slot.Select>
                {still ? (
                  <Image
                    value={still.image}
                    alt={still.alt}
                    frame={false}
                    fit="cover"
                    sizes={imageSizes}
                    className="size-full object-cover"
                  />
                ) : null}
              </div>
              <div className="flex flex-col gap-0 max-bp1440:text-small max-bp1440:leading-[1.4] bp1440:text-base bp1440:leading-[1.4]">
                <Slot.Text slot={row.title} as="p" className="w-fit max-w-full text-ink" />
                <Slot.Text slot={row.subtitle} as="p" className="w-fit max-w-full text-ink/40" />
              </div>
            </Slot.Object>
          </motion.div>
        );
      })}
    </Slot.List>
  );

  if (!desktopCarousel || empty) return list;

  return (
    <div className="relative w-full lg:left-1/2 lg:w-[100cqw] lg:-translate-x-1/2">
      {list}
      {showControls && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 hidden h-[calc(100%-0.25rem)] max-bp1440:w-[6.6875rem] bg-gradient-to-r from-background max-bp1920:-left-px max-bp1920:from-[0.125rem] to-background/0 lg:block bp1440:w-[7.25rem]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 hidden h-[calc(100%-0.25rem)] max-bp1440:w-[6.6875rem] bg-gradient-to-l from-background max-bp1920:-right-px max-bp1920:from-[0.125rem] to-background/0 lg:block bp1440:w-[7.25rem]"
          />
          <button
            type="button"
            aria-label="Previous highlight"
            disabled={!scrollState.previous}
            onClick={() => scroll("previous")}
            className="absolute z-10 hidden -translate-y-1/2 place-items-center rounded-control bg-ink transition-colors hover:bg-ink/80 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-default disabled:opacity-40 lg:left-4 max-bp1440:top-[calc(50%-2.75rem)] max-bp1440:size-6 bp1280:left-5 lg:grid bp1440:left-5 bp1440:top-[calc(50%-2.875rem)] bp1440:size-8 bp1920:left-12"
          >
            <img
              src={carouselArrowLeftIcon}
              alt=""
              aria-hidden="true"
              className="size-4"
            />
          </button>
          <button
            type="button"
            aria-label="Next highlight"
            disabled={!scrollState.next}
            onClick={() => scroll("next")}
            className="absolute z-10 hidden -translate-y-1/2 place-items-center rounded-control bg-ink transition-colors hover:bg-ink/80 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-default disabled:opacity-40 lg:right-4 max-bp1440:top-[calc(50%-2.75rem)] max-bp1440:size-6 bp1280:right-5 lg:grid bp1440:right-5 bp1440:top-[calc(50%-2.875rem)] bp1440:size-8 bp1920:right-12"
          >
            <img
              src={carouselArrowRightIcon}
              alt=""
              aria-hidden="true"
              className="size-4"
            />
          </button>
        </>
      )}
    </div>
  );
}
