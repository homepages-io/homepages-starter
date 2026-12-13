// classic-offering: an offering memorandum, a PDF of single letter landscape pages read on
// screen and printed on an office printer. One template covers three offerings, told apart
// by the property's facts: a commercial space for lease, a commercial space or building for
// sale, and a multifamily investment for sale. Pages that don't apply hide themselves.
import { type DocumentFormat, defineTemplate, facts } from "@homepages/concrete";

import "./globals.css";
import icon from "./icon.svg";
import {
  AvailabilityPage,
  BackPage,
  CoverPage,
  LocationPage,
  OverviewPage,
  Suite1Page,
  Suite1PhotosPage,
  Suite2Page,
  Suite2PhotosPage,
  Suite3Page,
  Suite3PhotosPage,
  Suite4Page,
  Suite4PhotosPage,
  Suite5Page,
  Suite5PhotosPage,
  Suite6Page,
  Suite6PhotosPage,
  TradeAreaPage,
  WorkforcePage,
} from "./pages/pages";

// Letter landscape with no bleed: the memorandum prints on office printers, which can't
// print to the edge, so nothing is designed to be trimmed. The shipped `letterLandscape`
// preset carries a 1/8 in bleed, so this is its own format, with no `preset` field.
//
// Geometry (`format-geometry`: 96 CSS px per inch): frame 1056 x 816 CSS px, a 3300 x 2550
// device px capture at 300 dpi, and a PDF page of 792 x 612 pt.
export const letterLandscapeNoBleed = {
  id: "om-letter-landscape",
  label: "Offering Memorandum (11×8.5)",
  category: "brochure",
  width: "11in",
  height: "8.5in",
  dpi: 300,
} as const satisfies DocumentFormat;

export default defineTemplate({
  key: "classic-offering",
  // Two words is the display-name ceiling.
  name: "Classic Offering",
  format: letterLandscapeNoBleed,
  icon,
  access: "global",
  // One printed page per template page, in print order (lib/page.ts, PLAN). A page that
  // doesn't apply to the property hides its section and drops out of the PDF.
  facts,
  pages: {
    cover: { label: "Cover", page: CoverPage },
    overview: { label: "Overview", page: OverviewPage },
    availability: { label: "Availability", page: AvailabilityPage },
    "suite-1": { label: "Suite 1", page: Suite1Page },
    "suite-1-photos": { label: "Suite 1 photos", page: Suite1PhotosPage },
    "suite-2": { label: "Suite 2", page: Suite2Page },
    "suite-2-photos": { label: "Suite 2 photos", page: Suite2PhotosPage },
    "suite-3": { label: "Suite 3", page: Suite3Page },
    "suite-3-photos": { label: "Suite 3 photos", page: Suite3PhotosPage },
    "suite-4": { label: "Suite 4", page: Suite4Page },
    "suite-4-photos": { label: "Suite 4 photos", page: Suite4PhotosPage },
    "suite-5": { label: "Suite 5", page: Suite5Page },
    "suite-5-photos": { label: "Suite 5 photos", page: Suite5PhotosPage },
    "suite-6": { label: "Suite 6", page: Suite6Page },
    "suite-6-photos": { label: "Suite 6 photos", page: Suite6PhotosPage },
    location: { label: "Location", page: LocationPage },
    "trade-area": { label: "Trade area", page: TradeAreaPage },
    workforce: { label: "Workforce", page: WorkforcePage },
    back: { label: "Contact", page: BackPage },
  },
  preview: {
    blurb: "An offering memorandum in warm ink and DM Sans capitals: commercial spaces for lease or sale, and multifamily investments.",
    intents: ["for_sale", "for_rent"],
    types: ["multi_family", "investment"],
    demoUrl: null,
  },
  fixtures: "./fixtures/index.json",
});
