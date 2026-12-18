# classic-brochure

Classic Brochure: a roll-fold listing brochure, 18 × 9 in flat, three 6 × 9 in panels a
side, printed on both sides. The format is the sheet and a side is a horizontal page
(`direction: "row"`) of its three panel sections, so the editor shows the two sheets as they
print: the outside reads flap, back cover, cover and the inside left, middle, right. It
wears the classic carousel's look (`classic-carousel`): DM Sans, warm ink on a pale ground,
a beige accent. Written with Concrete; it is the library's example of a folded print piece.

Design source: an in-house tri-fold design at 100 design px an inch; there is no design
file. Its palette, type scale and panel geometry are the values in `globals.css`, the
webfont is in `fonts/`.

## Prerequisites

- **Node** 22.13 or a later 22, or Node 24 or newer, with the **npm** that comes with it.
- **Chromium**: the playground's Download prints the PDF with the
  build the platform renders with. Concrete carries the
  Playwright that pins that build, so the workspace adds nothing for it; on a machine
  without the build, the first capture answers with the one command that installs it.

## Commands

- `npm run dev` — preview the two sides with their editor
- `npm run check` — every requirement a template must satisfy
- `npm run build` — write the template's built files and its manifest to `.concrete/build/`;
  it prints no PDF. A fixture's print PDF comes from the playground's Download
  (`npm run dev`).
- `npm test` — the unit tests beside the `lib/` modules they pin

Publishing: see the repository README (`concrete publish`, the key is the environment).

## Fixtures

One content fixture per property, each named for the property it is on and listed in
order in `fixtures/index.json`, the properties under `fixtures/properties/`:

- condo-building: 618 Twentieth, eleven residences for sale; this copy carries the
  building's wordmark and its builder's mark, each residence's floor and a website, so the
  cover's logo title, the multi-unit flap at five spec rows with the developer block, two
  agents of five, the QR on the building's site, five photos, the many-unit table and its
  banner, three units' plans over the banner, each under its floor pill
- lake-condo: Harbor Pointe, one unit with one plan and a website (this copy's
  `site_url`); the cover's address wordmark, the single-home flap at three rows, two
  agents, the single home's description over eight described features, the unit's one
  plan filling its page from the top down to the banner
- triplex: three leased flats, two with a plan, and a website (this copy's `site_url`);
  the multi-unit flap without a developer, one agent's portrait, the two-to-five-unit table
  over six described features, one plan per unit beside its specs
- sparse-listing: a one-line listing of phone photos; a one-paragraph flap, an agent with
  no headshot or bio, no property website, so the QR points at the agent's own site (this
  copy's contact `website`), one photo with the text, the map over its eight place cards

Any other state, such as a text at its cap, the map over place rows, a plan far taller
than wide or another display case, is an edit in the playground.

## What to copy

| Section or piece | What it demonstrates |
|---|---|
| `template.ts`, `pages/sheets.tsx`, `globals.css` | a folded print piece: the format is the flat sheet, one horizontal page per printed side, its panels required sections each the frame tall and its panel wide, inset by the bleed on its outer edges only and clipping at the fold |
| `sections/flap` | a picked list of spec rows whose pick chooses each row's label and a per-row write its figure (`lib/spec-labels.ts`); no variant: the developer label and logo print under the rows (75 higher) when the logo pick (a light mark only, a dark one declined as it would vanish on the dark ground) or the user filled the logo, and an empty logo drops out, the user uploading a mark from the card |
| `sections/back` | no variant, since one agent or two draw the same fields: the render reads the section's own agents list, a lone agent's 200 x 250 portrait or each of two's same portrait cut to 150 x 160 from its top, the list's `max: 2` binding the property's first two contacts; per-contact bio writes; computed default copy the user may edit |
| `sections/back/lib/link.ts`, `lib/qr.ts`, `components/QrCode.tsx` | a QR drawn in the template from a link slot: the site fact, else the first contact's website through a rule (a `compute()` returning the first contact), a pure encoder, one SVG path so the PDF carries it as vector |
| `sections/cover` | an `address` / `logo` variant the user switches, starting from whether the logo pick found a mark: the logo or the address wordmark each their case's, the wordmark a two-tone street and city, the street in the medium weight without its type (`lib/street-without-type.ts`), the logo case's empty logo the box the user uploads into; a radial shade on a turned box, never a filter (`lib/address-line.ts` the footer line) |
| `sections/left`, `lib/photo-layout.ts` | a `one` / `three` / `five` layout the user switches, starting from how many grid boxes the picks filled, each case gating its own boxes and the two with text the heading, title and overview: each ordered pick declines when no distinct strong photo remains and reads the cover's hero and every earlier pick to exclude them |
| `sections/middle`, `lib/table-layout.ts` | a `single` / `few` / `many` variant the user switches, starting from the section's own units list (two or more `few`, past seven `many`): the description; the summary and the table; or the summary, the table and its banner, the banner's slots gated to `many` alone; inside the few case two table sizes the render derives from the unit count (five rows, or seven): the units bound to `facts.units`, each item's fields read off the unit its list hands in, the table cut to each layout's rows with the rest mounted and hidden, a banner worded by the back cover's QR link, a glyph-picked features list (`lib/catalog.ts`) whose lines print in every case but `many` |
| `sections/right`, `lib/plan-layout.ts` | a `few-places` / `many-places` / `floor-plans` variant the user switches, starting from the section's own lists: `floor-plans` when any unit has a plan, else the map over up to nine places as cards or, past nine, twelve as rows, drawn from six `fill.find` place lists of one kind each, numbered across the lists inside one grid (`components/PlaceList.tsx`, `lib/poi-rows.ts`); inside `floor-plans` the render derives the layout from the unit count alone, kept apart from the case: one unit's name and specs over its plans (one plan fills the room from its top), or a row per unit under its building floor's pill, the first three with a plan, either above the banner, an empty page its null state |
| `sections/right/PlanTurn.island.tsx`, `components/UnitPlans.tsx` | a tall plan turned a quarter to run wide, measured from the loaded picture where the host stamps no size |
| `sections/right/PlacesMap.island.tsx`, `styles.css` | a captured Mapbox map: one still frame, numbered markers matching the rows, the engine's rules hand-written so no motion ships |
| `components/MediaPlaceholder.tsx` | empty media's null state, a glyph and a few words for the reader in the media's own box |
| `globals.css` | one plain `@theme`: the colours and type roles, DM Sans as a variable font (SIL OFL, `fonts/OFL.txt`) drawing three weights, the design unit (`--spacing: 0.96px`, 100 design px an inch) and the bleed outset |

## Print

The PDF the playground's Download (`npm run dev`) saves is the file for the print shop, one
page per sheet side:

- **Page size**: 1314 × 666 pt (18.25 × 9.25 in), two pages, the outside then the inside.
- **Bleed**: 0.125 in (9 pt) on the outer edges, already inside the page. Each panel
  section reaches the bleed on the sheet's outer edges and stops at the fold, clipping
  whatever bleeds past it there.
- **Trim**: 18 × 9 in, 0.125 in in from every edge of the PDF. Concrete writes no `/TrimBox`
  or `/BleedBox`, so the page size is the only statement of it: tell the shop "trim 0.125 in
  on all sides".
- **Folds**: two, at 6 and 12 in from the trim's left edge (6.125 and 12.125 in from the PDF's
  left edge), on both pages. Nothing crosses a fold: the cover photograph and the map run to
  their panel's edges and stop at the fold, and every text sits 0.5 in inside its panel.
- **Color**: sRGB, no CMYK conversion or ICC profile; `print-color-adjust: exact` on every
  panel so a viewer or RIP keeps the ink and beige grounds. The shop converts to CMYK.
- **Resolution**: each photograph is embedded from the cut its box needs: over the
  `lake-condo` fixture every photograph prints at 315 dpi or more (the cover's 2048 px across
  6.25 in, 328 dpi).
- **Type**: text stays text and is selectable. DM Sans is embedded; Chromium's print path
  writes its faces as Type 3 fonts, real vector outlines, not bitmaps. Printers accept them.
- **QR**: vector, one path; it decodes to the property's site, or to the first agent's
  website when the property has none.
- **Cover shade**: the photograph's radial shade is a PDF smooth shading (type 1). Acrobat,
  Chrome and print RIPs draw it; pdf.js-based previews cannot and show a flat colour wedge
  in its place.
