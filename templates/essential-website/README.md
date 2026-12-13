# essential-website

Essential Website: a light, typographic building site, where every section's copy reveals
line by line as it scrolls in. A filterable, paged table of available residences with their
floor plans, a photo carousel with a full-screen viewer, per-residence 3D tours, a video
tour, amenities, a neighborhood map, favorite places, an FAQ, the leasing team and a lead
form. Written with Concrete. This directory is the whole template.

Design source: a commissioned building-site design; its icon exports are the SVGs under
`assets/` and each section's `assets/`, bar `sections/amenities/assets/icons/`, Material
Symbols Sharp picked to match them. The webfont is Google Sans Flex (`fonts/`, with its
licence).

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

- condo-building: 618 Twentieth, eleven residences for sale with sold and reserved units,
  per-unit plans, two videos, two tours and a brochure; every section, the realtor's
  four-and-up carousel over a five-agent team at two brokerages, two rotating partner logos
- walk-up: The Corbel, eight apartments for rent with one plan each and no video, tour or
  brochure; the 3D and video bands off, no brochure button, a three-agent team
- lake-condo: Harbor Pointe E103, one waterfront condo for sale with its plan, a linked
  video and an HOA fact sheet; the single-home layout (the hero's bedroom, bathroom and
  price stats, "View floor plans"), no 3D band, a two-agent team

Any other state, such as a text at its cap, a section off, a tour without a thumbnail or
another display case, is an edit in the playground.

## What to copy

| Section or piece | What it demonstrates |
|---|---|
| `sections/header` | a sticky bar whose contact buttons open one dialog with two lead forms (talk to an advisor, schedule a visit); the listing agent computed from the first contact, a row every other section mirrors |
| `sections/header/ContactFlow.island.tsx`, `lib/visit-schedule.ts` | a dialog island that keeps a mobile form above the on-screen keyboard; the visit calendar's weeks and slots pure |
| `sections/hero` | a full-bleed photo with a parallax crop, a headline whose rendered line count times the CTA, a CTA worded by the units list's count, a unit summary computed from the units |
| `sections/hero/lib/unit-summary.ts`, `lib/highlight-tiles.ts` | bed, bath, size and price ranges summarised from the unit rows, and which three stats a phone draws, pure and tested |
| `sections/property-overview` | a two-tone paragraph revealed as one stagger, and a rotating rail of partner logos computed from the contacts that carry one |
| `sections/available-units` | units bound to `facts.units` through a `row`, per-unit writes, nested floor-plan rows |
| `sections/available-units/UnitBrowser.island.tsx`, `lib/unit-filters.ts`, `lib/size-range.ts`, `lib/unit-pages.ts` | filtering (bedroom and bathroom steps, a two-thumb size range), paging and a single-open accordion over rows the editor still marks (one `<details name>` per page, so it holds where React never runs); live in the canvas, where the editor's selected unit opens and turns to its page; every bucket, range and page window pure and tested |
| `sections/available-units/lib/card-motion.ts`, `styles.css` | a card's open and close as a measured-height slide that holds a closing card open and takes a moving card out of its `<details name>` group, the island still owning which card is open; below lg, the column heads sliding between a page's first two cards in CSS alone |
| `sections/available-units/lib/floor-plan-zoom.ts` | wheel, pinch, drag and key zoom for a full-screen floor plan, written straight to the DOM |
| `sections/gallery` | a picked list of photos with per-row caption writes, a drag-snap strip, a mosaic sheet and a full-screen viewer as components over one island's state |
| `sections/gallery/lib/drag-target.ts`, `lib/preload-window.ts`, `lib/mosaic.ts` | the strip's drag threshold, the eager-image window and the mosaic's row rhythm, pure and tested |
| `sections/tour-3d` | a band opening an in-place tour picker (over two or more tours; one opens directly) and viewer, the picker's fixed copy (literal JSX, not a slot) continuing the title's line stagger |
| `sections/video-tour` | a muted ten-second preview over uploaded and linked videos on one list, on one mounted player per row that expands in place to fullscreen under its native or host controls, closed only by Exit and Escape |
| `sections/video-tour/lib/preview-playback.ts` | the preview's cap and progress, and the clock its progress reads, pure and tested |
| `sections/video-tour/lib/provider.ts` | every source's player as one bridge (rewind, play, pause, mute) and its reports back |
| `sections/amenities` | a pick-of-glyphs feature list folded behind "Show more", a highlight carousel of bundled stills with each subject offered as a photo or a glyph, never both, a brochure download from the uploads |
| `sections/amenities/lib/catalog.ts`, `lib/presentation.ts` | a vocabulary split from its drawing, so no raster is reachable from the schema |
| `sections/neighborhood` | a live Mapbox map under server-rendered category lists; two islands that talk only through window events, the engine kept out of the renderer bundle |
| `sections/neighborhood/lib/map-camera.ts`, `lib/neighborhood-state.ts` | camera bounds, padding and the open card's placement, and the explorer's state machine, pure and tested |
| `sections/favorite-places` | three fixed local cards (an editable title and glyph, a summary answering what a buyer weighs in its category from the writer's own search, reading the address alone so the property's documents do not stand in for it), and the agent's quote under the mirrored agent row |
| `sections/faq` | a list write for the questions, a per-row answer fill, a fixed closing row of computed copy, a single-open accordion whose whole card toggles, bar a click inside its controls or one ending a text selection (`lib/accordion-state.ts`, pure and tested) |
| `sections/realtor` | a contact list laid out per roster count (one card, two, three, four and up as a carousel) from `data-cardinality`, with per-contact bio and quote writes |
| `sections/footer` | the `LeadForm` with a unit listbox a unit's contact link preselects across sections (`@/lib/unit-interest`), the address as two lines and a marquee, `CopyrightYear` |
| `sections/footer/lib/unit-listbox.ts`, `lib/address-lines.ts` | the listbox's keyboard and matching rules, and an address split into two lines, pure and tested |
| `sections/privacy-policy` | a fixed legal page as a section with no slots |
| `components/AnimatedWords.tsx`, `components/AnimatedSlotText.tsx` | text revealed word by word, staggered by the line each word wraps onto |
| `components/ReadMoreWords.tsx`, `lib/read-more.ts` | a reading text folded behind a Read more at the length its design was drawn for, opening in place inside its slot element (the amenities introduction, a team member's bio); the cut at the last whole word that fits, pure and tested |
| `components/MediaPlaceholder.tsx` | empty media's null state, a glyph and a few words for the visitor in the media's own box, used by the hero, gallery, tour, video and floor plans |
| `lib/reveal-phase.ts`, `lib/motion-timeline.ts` | one reveal on view for every section (static when already in view or under reduced motion) and its timing |
| `lib/carousel-trackpad.ts`, `lib/carousel-wheel-plugin.ts` | one axis lock per trackpad gesture for native scroll strips and for Embla |
| `lib/format.ts` | price formatters that read either thousands separator, print en-US (comma groups, a point compacts) and pass non-prices through |
| `globals.css` | the one root sheet: the theme, the font face, the scrollbar and the masked listing icons |
