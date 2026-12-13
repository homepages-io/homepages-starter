# classic-offering

Classic Offering: an offering memorandum, written with Concrete. It is a PDF of single
11 × 8.5 in landscape pages with no bleed, read on screen and printed on an office printer.
One template covers three offerings, told apart by the property's facts: a commercial space
for lease, a commercial space or building for sale, and a multifamily investment for sale.
A page that doesn't apply hides its section and drops out of the PDF. The look is the
classic carousel's: warm ink and white, DM Sans with capital titles, hairlines and
square corners. This directory is the whole template, and the library's document example.

Design source: an in-house offering design at its letter landscape page; there is no
design file. Its palette and type roles are in `globals.css`, the font and its licence in
`fonts/`.

## Prerequisites

The same on macOS, Windows and Linux:

- **Node** 22.13 or a later 22, or Node 24 or newer, with the **npm** that comes with it.

Every command here runs as written in bash, zsh, PowerShell and cmd.

## Commands

- `npm run dev`: preview the pages with their editor
- `npm run check`: every requirement a template must satisfy
- `npm run build`: write the publishable artifact
- `npm test`: the unit tests beside the `lib/` and section modules

The template is org-scoped (`template.ts`): HomePages' own orgs.

## Fixtures

One file per fixture under `fixtures/`, listed in this order in `fixtures/index.json` with
the sample properties they sit on (`fixtures/properties/`). Concrete names a fixture by
its file.

- `office-building.json`: an office building for sale, the Edmond building offered whole
  with all six suites vacant; every suite page and suite-photo page prints.
- `mixed-use.json`: commercial space for lease, the same building's corner storefront and
  office suite.
- `triplex.json`: a multifamily investment for sale, the North Portland triplex; no suite
  page prints. Its content states only the location page's transit stations, so every
  other page draws before the fill.

## What to copy

| Section or piece | What it demonstrates |
|---|---|
| `template.ts` | a document template with its own `DocumentFormat`: letter landscape with no bleed, since an office printer can't print to the edge; one page per template page, in print order |
| `lib/page.ts`, `components/PageFrame.tsx`, `lib/frame-slots.ts` | the page every section draws on: the ink bar naming the page with the property at its right, the 960 × 684 body, and the ruled foot with the brokerage and page number; the frame's two hidden slots that each content section declares, so the frame needs no section of its own |
| `components/DropEmptyPages.island.tsx` | one template for three kinds of offering: a page that doesn't apply hides its section by a `visibility` rule over the property's facts, and this island removes the empty frames before the PDF capture so no blank sheet prints |
| `components/PageNumber.island.tsx` | page numbers that recount in the PDF when pages drop out, counted for single pages |
| `sections/cover`, `sections/cover/lib/locality.ts` | the cover: an ink panel with the brokerage's mark, the deal, the property in capitals, its locality, what is offered and the headline, key figures at the foot, and the building photo filling the rest of the page; never a price or an availability date |
| `sections/overview` | the kind of offering, a headline, a summary, three highlights each with an icon picked in the editor (`components/Icon.tsx`), the facts table, and three photos |
| `sections/availability` | every suite's floor, size, condition, timing and tour link in one table over three photos, each cell mirroring the suite's own page so the two never disagree |
| `lib/suites.ts`, `components/SuitePage.tsx`, `components/PlanPins.island.tsx`, `sections/suite-<k>` | six sibling sections sharing one render, each with its `k` fixed: page k draws the property's k-th space and hides past the last. The floor plan with a numbered pin where each photo was taken, size and terms, the tour button; a wide plan takes the full width |
| `components/SuitePhotos.tsx`, `sections/suite-<k>-photos` | a suite's existing-conditions photos, six to a page, captioned only where a caption was written |
| `sections/location`, `sections/location/lib/plans.ts` | a location map chosen from six by the listing's type and its biggest location question (time to places, customers on foot, the 15-minute drive, what's being built, growth, getting here), and four written talking points beside live figures |
| `sections/trade-area`, `sections/trade-area/lib/census.ts` | the 1, 3 and 5-mile rings with block groups shaded by density, and the seven Census figures for each ring, read live from the Census Bureau while the memorandum is captured; nothing stored in the content |
| `sections/workforce` | jobs, schooling and commuting from the Census Bureau, read live: an ink panel of figures beside three sets of bars |
| `components/map/` | Mapbox maps built for one captured frame (`lib/print-map.ts`), a capture hold with a deadline (`lib/capture.ts`), shared per-document fetches (`lib/fetch.ts`), and tags and overlays drawn as markup so they print as vector type |
| `sections/back` | the contact page: an ink panel with the property and live links, the entrance photo, the team with their photos, and the one legal block with the Equal Housing mark (`components/EqualHousing.tsx`) |
| `lib/reads.ts` | the facts a written slot reads, pruned to what its brief uses: an offering reads its spaces and documents beside the description |
| `components/MediaPlaceholder.tsx`, `components/PhotosGlyph.tsx` | empty media's null state, a glyph and a few words in the media's own box |
| `globals.css` | the one root sheet: the classic palette, local DM Sans, twelve type roles in points, and `--spacing: 1px` on the 96-to-the-inch print grid |
