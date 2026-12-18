# classic-carousel

Classic Carousel: a ten-slide Instagram carousel at 1080×1350, one section per slide, from
the cover to the agent's call to action. Written with Concrete. This directory is the whole
template, and the library's image-format example: a slide is a section, each page places
one, and the export is the slides in page order.

Design source: an in-house carousel design at its 1080×1350 frame; there is no design file.
Its palette and type scale are the pixel values in `globals.css`, the webfont is in `fonts/`.

## Prerequisites

The same on macOS, Windows and Linux:

- **Node** 22.13 or a later 22, or Node 24 or newer, with the **npm** that comes with it.
- **git**, optionally. Nothing in the toolchain needs a repository; `npm create` makes a
  new workspace one when git is installed, and says so when it is not.
- **Chromium**, for an image or document template only (a deck, a social
  post, a print sheet): the playground's Download
  captures its pages with the build the platform renders with. Concrete carries the
  Playwright that pins that build, so the workspace adds nothing for it; on a machine
  without the build, the first capture answers with the one command that installs it.

Every command here runs as written in bash, zsh, PowerShell and cmd.

## Commands

- `npm run dev` — preview the template with its editor
- `npm run check` — every requirement a template must satisfy
- `npm run build` — write the template's built files and its manifest to `.concrete/build/`;
  it captures nothing: a print PDF or a page's image comes from the playground's Download
  (`npm run dev`)
- `npm test` — the unit tests beside the `lib/` modules they pin

Publishing: see the repository README (`homepages publish`, the key is the environment).

## Fixtures

One content fixture per property, each named for the property it is on and listed in
order in `fixtures/index.json`, the properties under `fixtures/properties/`:

- lake-house: 2290 Sturdivant Road, a single-family home for sale; every slide shows, the
  photo captioned, the agent stacked as `portrait`, the close a URL bar
- condo-building: 618 Twentieth, eleven residences; the cover's multi-unit rail, the tour,
  a `portrait` agent and a URL-bar close
- rental-apartment: 318 West Sixth, Unit 406, a furnished studio for rent; the photo
  clean and the agent `split`
- sparse-listing: 757 NE 85th Street, one sentence and no plan, so the residence hides;
  a `split` agent with no headshot

Any other state, such as a text at its cap, a slide off or another display case, is an
edit in the playground.

## What to borrow

| Section or piece | What it demonstrates |
|---|---|
| `sections/cover` | a hidden display variant computed from the unit count, each case's figures gated by `when`; the first unit as a rule (a `compute()` returning it); building-wide ranges and a compact starting price (`lib/unit-figures.ts`) |
| `sections/vision` | a two-tone paragraph: two writes in one `object`, the lead in ink and the continuation dimmed |
| `sections/unit` | visibility computed from its own floor-plan slot; the first unit's members as stat cards (`components/StatCard.tsx`); a free-crop plan in a well, with its null state |
| `sections/photo` | a fill-picked variant (captioned or clean) whose brief shares one question with the photo's pick |
| `sections/gallery` | three fixed picks in a grid, each with its own brief; visibility from those three slots, any one empty hiding the grid |
| `sections/amenities` | three fixed `object` cards (photo, name, blurb) over an open `list` of rows |
| `sections/neighborhood` | three `fill.find` place lists, each card closing on a write; a live Mapbox map for a still capture, its pins server markup the island only places, its capture hold released when the engine is idle |
| `sections/neighborhood/lib/map-anchors.ts`, `lib/poi-rows.ts` | the attribute contract between the render and the island, the camera box mirrored through the property, and the place-row rules, all tested |
| `sections/tour` | a dark full-bleed slide under a gradient scrim; visibility from the printed website slot, so clearing it hides the slide |
| `sections/agent` | a fill-picked arrangement judged on the bio; fixed headings as `compute` constants; the headshot's null state |
| `sections/cta` | a fill-picked call to action (button or URL bar); an office address on one line (`lib/address-one-line.ts`); the address ghosted along the bottom edge |
| `components/SlideHeader.tsx`, `components/SlideFooter.tsx` | the bands every slide opens and closes on, light and dark, typed by slot kind (`SlotBinding<TextSlot>`) |
| `components/MediaPlaceholder.tsx` | empty media's null state, a glyph and a few words for the visitor in the media's own box |
| `lib/wordmark.ts` | the header band's street wordmark and city, derived from the address and tested |
| `lib/address-line.ts`, `lib/format.ts` | an address as one line on a chosen separator; the price and URL formatters two slides share |
| `globals.css` | the one root sheet for a fixed format: tokens in design pixels, a self-hosted variable font |
