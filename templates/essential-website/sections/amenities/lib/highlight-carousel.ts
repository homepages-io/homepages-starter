// The highlight cards' layout by count: a static row below two, a phone carousel from
// two, and a full-bleed desktop carousel with arrows from four.

const CAROUSEL_THRESHOLD = 2;
const DESKTOP_CAROUSEL_THRESHOLD = 4;
const SCROLL_EDGE_EPSILON = 1;

export function isHighlightCarousel(itemCount: number): boolean {
  return itemCount >= CAROUSEL_THRESHOLD;
}

export function hasDesktopHighlightCarousel(itemCount: number): boolean {
  return itemCount >= DESKTOP_CAROUSEL_THRESHOLD;
}

/** Up to the 1920 layout the arrows always show; wider, only while the row overflows. */
export function shouldShowHighlightControls(viewportWidth: number, scrollable: boolean): boolean {
  return viewportWidth <= 1920 || scrollable;
}

export type HighlightScrollState = { scrollable: boolean; previous: boolean; next: boolean };

/** Which way the row can still scroll, within a pixel of each edge (sub-pixel widths). */
export function highlightCarouselScrollState(metrics: {
  scrollLeft: number;
  clientWidth: number;
  scrollWidth: number;
}): HighlightScrollState {
  const { scrollLeft, clientWidth, scrollWidth } = metrics;
  const scrollable = scrollWidth - clientWidth > SCROLL_EDGE_EPSILON;
  return {
    scrollable,
    previous: scrollable && scrollLeft > SCROLL_EDGE_EPSILON,
    next: scrollable && scrollLeft + clientWidth < scrollWidth - SCROLL_EDGE_EPSILON,
  };
}
