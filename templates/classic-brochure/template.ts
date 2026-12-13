// classic-brochure: a roll-fold listing brochure, 18 x 9 in flat, three
// 6 x 9 in panels a side, printed both sides. A side is a page: the canvas shows the two
// sheets as they print, each a row of its three panel sections.
import { type DocumentFormat, defineTemplate, facts } from "@homepages/concrete";

import "./globals.css";
import icon from "./icon.svg";
import { InsideSheet, OutsideSheet } from "./pages/sheets";

// The flat sheet, trim 18 x 9 in, 18.25 x 9.25 in with bleed. No `preset`: nothing in the
// format library is this size.
export const trifold = {
  id: "trifold-18x9",
  label: "Tri-fold Brochure (18×9)",
  category: "brochure",
  width: "18in",
  height: "9in",
  dpi: 300,
  bleed: "0.125in",
} as const satisfies DocumentFormat;

export default defineTemplate({
  key: "classic-brochure",
  name: "Classic Brochure",
  format: trifold,
  icon,
  access: "global",
  // One horizontal page per printed side, in the order the sides print. No page is optional and
  // every section is required: a sheet with a hole is not a brochure.
  facts,
  pages: {
    outside: { label: "Outside", direction: "row", page: OutsideSheet },
    inside: { label: "Inside", direction: "row", page: InsideSheet },
  },
  preview: {
    blurb: "A tri-fold listing brochure: cover, residences, floor plans, the team.",
    intents: ["for_sale", "for_rent"],
    types: ["single_family", "condo_townhome", "multi_family", "investment"],
    demoUrl: null,
  },
  fixtures: "./fixtures/index.json",
});
