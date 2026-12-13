// The page every section draws on, and the numbers the memorandum's pages carry.
//
// One letter landscape page per template page, 1056 x 816 CSS px (11 x 8.5 in at 96 px to
// the inch), no bleed: the frame is the trim. The safe area is 48 inside every edge.
// A content page has three bands:
//   the bar     y 0..52     ink, edge to edge, naming the page, the property at its right
//   the body    y 79..763   the page's own content, 960 x 684
//   the foot    y 780..816  a hairline edge to edge, the brokerage, the staging note, the number

/** Tailwind compiles only class names it can read, so each box is spelled out. */
export const PAGE = "relative h-816 w-1056 overflow-hidden bg-white [print-color-adjust:exact]";

/** The body band of a content page, as an absolutely placed box. */
export const BODY = "absolute top-79 left-48 h-684 w-960";

// PAGE NUMBERS. A printed template's sections are not told which pages are switched on or
// hidden (Concrete gives `nav.pages` to websites only), so the server prints each page's
// number in the full memorandum, every page on (PLAN below), and the page-number island
// corrects it in the PDF, where every page that prints is stacked in one document and a
// page can count its place. In the editor's canvas each page is drawn alone, so it shows
// the full memorandum's numbers.

/** Every page's id in template.ts, in print order. */
export const PLAN = [
  "cover",
  "overview",
  "availability",
  "suite-1",
  "suite-1-photos",
  "suite-2",
  "suite-2-photos",
  "suite-3",
  "suite-3-photos",
  "suite-4",
  "suite-4-photos",
  "suite-5",
  "suite-5-photos",
  "suite-6",
  "suite-6-photos",
  "location",
  "trade-area",
  "workforce",
  "back",
] as const;
export type PageId = (typeof PLAN)[number];

/**
 * The number of the page at index `i` in a memorandum of `count` pages. The cover is page
 * 1 and the back cover the last; neither prints its number.
 */
export function numberAt(i: number, count: number): number | null {
  if (i < 1 || i >= count - 1) return null;
  return i + 1;
}

/** A page's number in the full memorandum. */
export function plannedNumber(page: PageId): number | null {
  return numberAt(PLAN.indexOf(page), PLAN.length);
}
