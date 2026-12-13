// The team carousel's decisions by member count: one member is the editorial solo card,
// two or more a carousel of collapsed cards that expand on click, and four or more a
// full-bleed desktop carousel with arrows. The layout root's `data-cardinality` keys the
// stylesheet on the same counts.

import type useEmblaCarousel from "embla-carousel-react";

// embla-carousel itself is not a direct dependency, so its options type is read off the hook.
type EmblaOptionsType = NonNullable<Parameters<typeof useEmblaCarousel>[0]>;

export function isCarousel(itemCount: number): boolean {
  return itemCount >= 2;
}

export function hasDesktopCarousel(itemCount: number): boolean {
  return itemCount >= 4;
}

/** The layout's `data-cardinality`: "1", "2", "3" or "4-plus". */
export function cardinality(itemCount: number): string {
  return hasDesktopCarousel(itemCount) ? "4-plus" : String(itemCount);
}

/** Up to the 1920 layout the arrows always show; wider, only while the cards overflow. */
export function shouldShowRealtorControls(viewportWidth: number, scrollable: boolean): boolean {
  return viewportWidth <= 1920 || scrollable;
}

/** A click on the expanded card collapses it; on any other card, expands that one instead. */
export function nextExpandedIndex(current: number | null, clicked: number): number | null {
  if (!Number.isInteger(clicked) || clicked < 0) return current;
  return current === clicked ? null : clicked;
}

/** The card the editor's selection expands: none for the list itself or an out-of-range item. */
export function expandedIndexFromSelection({
  itemCount,
  itemIndex,
}: {
  itemCount: number;
  itemIndex: number | undefined;
}): number | null {
  if (itemIndex === undefined) return null;
  if (!Number.isInteger(itemIndex) || itemIndex < 0 || itemIndex >= itemCount) return null;
  return itemIndex;
}

/** A pointer that moved more than `threshold` px between down and up was a drag, not a click. */
export function isCardClick(
  start: { x: number; y: number },
  end: { x: number; y: number },
  threshold = 8,
): boolean {
  return Math.abs(end.x - start.x) <= threshold && Math.abs(end.y - start.y) <= threshold;
}

/** Embla's options: dragging only where the layout is a carousel at that width. */
export function realtorCarouselOptions({
  carousel,
  desktopCarousel,
  reduceMotion,
  showControls,
}: {
  carousel: boolean;
  desktopCarousel: boolean;
  reduceMotion: boolean;
  showControls: boolean;
}): EmblaOptionsType {
  return {
    loop: false,
    align: "start",
    containScroll: "trimSnaps",
    duration: reduceMotion ? 0 : 25,
    watchDrag: carousel,
    active: carousel,
    // Slot.List is display:contents, so it has no box. Measure the cards.
    container: ".realtor-team",
    slides: ".realtor-card",
    breakpoints: {
      "(min-width: 64rem)": {
        active: desktopCarousel,
        watchDrag: desktopCarousel && showControls,
      },
    },
  };
}
