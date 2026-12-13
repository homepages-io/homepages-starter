# The library template standard

A library template is the example every future template is built from, for a reader (a
coding agent first, a developer second) who copies a whole template, then sections, then
pieces, and only then writes by hand: every level of the tree is a self-contained unit. A
template is finished when every line below holds, judged in review (`homepages check`
grades defects, not structure); where a template here differs, the standard is right.

## Principles

Every rule here, and every rule added later, passes one test: *can a reader apply it
from a directory listing, and does it make the unit it governs copyable?*

- **P1 The name says the role.** One spelling per kind of file (`section.tsx`,
  `styles.css`, `<Name>.island.tsx`, `lib/<name>.ts`, `lib/<name>.test.ts`,
  `fixtures/<property>.json`). *Test:* a listing reads as a table of contents.
- **P2 One file, one thing; one folder, one unit.** *Test:* copying a section folder
  copies a working section, and no file is a grab bag.
- **P3 Three import tiers.** `./…` the section's own, `@/…` the shared tier, a package
  name the framework or a dependency. *Test:* no section imports another's internals; the
  one sibling import is a section value, for a slot reference (`Hero.slots.agent`).
- **P4 Shared means two or more, one level up, once.** *Test:* every shared module has two
  or more importing sections; no byte-copies, no near-twins, no `utils/` beside `lib/`.
- **P5 A section's stylesheet styles that section.** *Test:* tokens, `@font-face`, type
  roles and every rule two sections need sit in `globals.css`.
- **P6 Pages compose; sections are the unit.** *Test:* a page file holds imports and
  section placements only, one file per page.
- **P7 A test earns its place.** The browser proves a template. *Test:* every test pins a
  pure decision whose defect the browser would not show, beside its module.
- **P8 A library section is complete, not minimal.** *Test:* its variant, slots, sources,
  briefs, island, helpers, fixture content and styles are decided in it; a copier deletes.
- **P9 A section never collapses.** Whatever its slots hold, a visible section keeps a
  box a user can see and click. *Test:* with its slots cleared in the playground, every
  section is on the page.

## 1. The shape

One tree, every template, every format (a slide is a section, the deck its page). An
*opt.* entry exists only when the template has that thing. **Nothing else is invented**:
no `utils/`, `hooks/`, `contexts/`, `tools/`, `types/` or `test/`.

```
README.md                    identity, commands, fixtures, what to copy (§ 5)
template.ts                  key, name, format, access, facts, pages
fill-reads.ts                PROPERTY: the facts the writes read                (opt.)
globals.css                  Tailwind, the theme, @font-face, type roles: the one root sheet
icon.svg
pages/<id>.tsx               one file per page; places sections, nothing else
sections/<key>/
  section.tsx                slots, sources, render: imports → constants → slots → section() → render
  styles.css                 this section's rules only                          (opt.)
  <Name>.island.tsx          one client file per island, its state machine only (opt.)
  components/<Name>.tsx      server render parts used only here                 (opt.)
  lib/<name>.ts              pure logic used only here                          (opt.)
  lib/<name>.test.ts         its test, where P7 asks for one                    (opt.)
  assets/                    files only this section's markup references        (opt.)
components/<Name>.tsx        render parts two or more sections use              (opt.)
lib/<name>.ts  (+ .test.ts)  pure logic two or more sections use                (opt.)
assets/                      files two or more sections reference; manifest.json where
                             exports came from a design file
fonts/                       webfonts, with their licence                       (opt.)
*.d.ts                       ambient types a dependency lacks, named for what they declare (opt.)
fixtures/                    data documents only; the shape is fixtures.md's (§ 4)
  index.json                 the fixture list: every property, then every content fixture
  <property>.json            one content fixture: the property it is on, its content by instance
  properties/<slug>/         property.json · README.md · sources.json · library.json · media/ · evidence/ (opt.)
```

- [ ] The tree is this one, cased `lib/<kebab>.ts`, `<Pascal>.tsx` for components and
  islands, `fixtures/<property>.json` named for its property. *Proof:* the listing matches.

## 2. Sections and islands

- [ ] `section.tsx` reads top-down: imports → constants → slot declarations →
  `section({…})` with its sources and computes → the render. *Proof:* read in order.
- [ ] A render over about 300 lines moves parts to `components/`; logic a render or an
  island decides with is a pure `lib/` module. *Proof:* line counts; none inline.
- [ ] Each island is `<Name>.island.tsx` at the section root, its state machine only, few
  per section, its served frame its first client frame; over about 600 lines it splits
  where state does not cross ([server and client](https://docs.homepages.io/concepts/server-and-client)).
  *Proof:* the listing, line counts, no jump on hydration in `homepages dev`.
- [ ] No dependency for what thirty lines do, one per job (one carousel library, one icon
  package); bundle weights under `check`'s ceilings with margin
  ([rules](https://docs.homepages.io/rules)). *Proof:* `package.json`, `check`'s weights.

## 3. The shared tier

- [ ] Root `components/`, `lib/` and `assets/` are flat (no `components/foundation/`),
  each entry used by two or more sections, imported only as `@/…`. *Proof:* importers
  counted; `grep -rn "\.\./\.\./" sections` finds no import.
- [ ] A file one section's markup references is in that section's `assets/`; data one
  section owns is its `lib/` modules and `assets/`. *Proof:* each asset's users counted.

## 4. Fixtures and tests

- [ ] The set follows [fixtures.md](./fixtures.md): one file per fixture, `index.json`
  naming each in the README's order. *Proof:* the README's fixture
  list maps one to one onto the files.
- [ ] Tests are only `lib/<name>.test.ts`, each pinning a pure decision with branches (a
  threshold, an aspect rule, a paging window, a formatter's rounding); none asserts a
  render, framework behaviour or a browser run, and none needs an asset loader.
  *Proof:* the listing; `npm test` is `node --import tsx --test "**/*.test.ts"`.

## 5. The README

- [ ] In order: identity (one paragraph), the design-source line, the commands, the
  fixture list naming which fixture draws which case, and a **what-to-copy table** (section
  or piece → what it demonstrates). Present state only; no layout block (the layout is
  this page's), no exceptions list. *Proof:* read cold, it says what you can take.

## 6. Names

- [ ] The template's `name` is two words: a qualifier, then what it makes. A template
  made for one brand is qualified by the brand's short name as its clients say it
  (`Block Website`, `Block Pitch`); a template for anyone, by one word for its design
  (`Classic Carousel`, `Essential Website`). What it makes is one word from this list:
  `Website`, `Brochure`, `Postcard`, `Listing` (a listing presentation), `Pitch` (a pitch
  deck), `Carousel`. A new kind of deliverable adds its word here. No size, fold or format
  in a name: the picker prints the format beside it. *Proof:* read the name cold, it says
  whose or what look, and what.
- [ ] The `key` is the name in lowercase kebab-case (`Block Website` → `block-website`),
  and the template's folder is its key. Renaming a template renames its key: a stored key
  is the template's identity, so the rename carries a catalog migration of every stored
  key. *Proof:* `homepages check` grades key against name; the folder matches the key.
- [ ] A concept the table covers carries its name; section `key`s and slot ids never
  change. A concept it lacks adds an entry. *Proof:* each covered name is the table's.

| Concept | Name | Kind |
|---|---|---|
| A slide's served-shape aspect | `slideAspect`, in `lib/aspect.ts` | helper |
| The gallery's line rhythm and `sizes` | `lib/mosaic.ts` | file |
| Point-of-interest entry rules (named, mappable, distance) | `lib/poi-rows.ts`, `formatDistance` | file · helper |
| An office address as two lines | `addressLines`, in `lib/address-lines.ts` | helper |
| The hero's agent card | `AgentCard` | component |
| The gallery carousel | `GalleryCarousel` | island |
| A section's inline glyphs | `components/icons.tsx` (the template's at the root, a section's own in its folder) | file |
| The lead form | `LeadForm` | island |
| The copyright line | `CopyrightYear` | island |
| Reveal on view | `RevealOnView`, in `components/RevealOnView.island.tsx` | island |
| The accordion's state | `accordionState`, in `lib/accordion-state.ts` | helper |
| Price and count formatters | `formatPrice`, `formatCount`, in `lib/format.ts` | helper |
| The page scroll lock | `lockPageScroll`, in `lib/lock-page-scroll.ts` | helper |
| A dialog's Tab focus trap | `trapFocus`, in `lib/trap-focus.ts` | helper |
| A form field read as text | `fieldText`, in `lib/form-field.ts` | helper |
| Empty media's null state | `MediaPlaceholder`, in `components/MediaPlaceholder.tsx` | component |

## 7. Comments carry what the code cannot say

- [ ] Every comment passes the **recoverability test**: it holds what a cold reader cannot
  recover from the code beside it (a *why*, an invariant, a gotcha, a pointer to another
  file, a landmine); an invariant a type or an assertion can hold is written as one.
  *Proof:* each block names which.
- [ ] No change narrative (dates, "since", "superseded", "until then", a quoted ask), no
  restated code, no design-tool node ids, no essays. *Proof:* no narrative in
  `grep -rnE "SINCE|SUPERSEDED|until then|20[0-9]{2}-[0-9]{2}-[0-9]{2}" sections lib`.
- [ ] One header (one to three lines) per non-obvious module, one docstring per export
  with a non-obvious contract; comments under about 15% of lines, no block over twelve.
  *Proof:* a per-file read; a count over `.ts`, `.tsx`, `.css`.

## 8. The slot schema is the product

- [ ] Every slot varies per property or is copy a user may rewrite, and the design draws
  it: a fixed heading is a `compute` constant (`compute(() => "Gallery")`), never a fill,
  and control chrome (a dialog's title, a button) is literal JSX. Grouped fields are one
  `object`, repeats one `list`, a set the design fixes one slot per member, a table's
  members a `row` ([slot builders](https://docs.homepages.io/reference/slot-builders));
  `required` is what the render cannot stand without, so a slot the render hides when
  empty is not required, and `when` states the real variant gate; labels are the
  customer's words. A crop states the frame's intent at each geometry (`mobile` for the
  narrow cut), and a frame that varies with the content rather than the viewport takes a
  free crop. *Proof:* each slot against the design and in the `homepages dev` editor.
- [ ] Every logo is cut out. A logo slot that lands its own asset (picked from the
  uploads, or uploaded into the slot) declares `process: [process.cutout()]`, so the mark
  sits on the design's ground without its file's background; the page serves the cut-out
  where background removal produced one, the original otherwise. A logo bound to a
  contact's (`contact.logo_dark`, `logo_light`, read through the contact's row) is cut
  out by that fact and declares nothing. *Proof:* every logo slot is bound to a contact or declares the cutout.
- [ ] Text set in one style is one slot, however many paragraphs it runs to: its value
  carries the line breaks (a blank line between paragraphs) and the render draws them
  with `multiline`, so one write fills it and a user moves a break by typing. Text splits
  into slots only where the design sets the parts differently (another type, colour or
  place). *Proof:* no two text slots in one style sit one after the other.
- [ ] A section is `required` only when the template cannot live without it, because a
  required section is one the user cannot hide. Most are not:
  - *On a page of several*, only what the page means nothing without is required: its
    chrome (a header, a hero, a footer). Every band between is the user's to drop, and
    what reads across sections resolves to its empty case when its source is gone.
  - *A section a `display.visibility` can hide is not required*: the template already
    says the page stands without it. A `display.variant` moves a shape, not presence, so
    it has no bearing.
  - *A page's only section is always required*, whatever it computes: the page goes by its
    `optional`, and an eye on the section beside the page's switch is a second control
    for one act, which would leave a blank page. A slide, a side or a sheet is such a page.
  - *Every panel of a horizontal page is required*, since one that dropped out would shift the
    rest across a fold.

  Dropping `required` also drops what the section asks of a property: a required slot
  asks for its facts only where nothing can hide it — under a required section that
  declares no `display.visibility`, on a page that is not `optional`, and, in a section
  with a `display.variant`, in every declared case (through one slot or one per case).
  A fact a piece cannot do without goes where nothing hides it. *Proof:* each page's
  placements against each section's `required` and `display`, and the page's
  `optional`.
- [ ] A text's `cap` is the most its design holds, so a user may stress the design and
  never break it: the longest text that still sets without overlapping another element,
  spilling the box it sits in or crossing the trim's safe line, with every other text of
  its section, every item of a list included, at its own cap, in each case that draws it,
  set in wordy listing prose (long words wrap sooner than plain ones).
  A text the design sets on one line takes the most that line holds. In print, where
  nothing folds, the cap is that measured fit. On a website a flowing text grows its band,
  so only a real break bounds it: copy over media, a fixed-height box, a one-line strip (a
  scrolling container is not one). A long reading paragraph folds behind a Read more at
  the length its design was drawn for and takes a cap of about three folds; a short
  flowing text takes the most its section's real break holds, and with none keeps the
  length its design was drawn for. A text that prints a fact (a street, a name, a price)
  takes no cap. No cap falls below the design's own copy or a real label its fixtures carry.
  The cap is not the length a fill writes to: the writer is told it as the room the text
  has and writes what reads naturally there, and the brief says how long where the design
  reads best shorter (§ 11). *Proof:* every capped text of a section set at its cap at once
  in the playground, read for overlap at each declared geometry.
- [ ] A derivable value is a `compute`, never a fill; a pick carries one judgement in one
  brief; a fill reads every fact its brief cites, and `fill-reads.ts` holds only what a
  brief reads ([AI fill](https://docs.homepages.io/concepts/ai-fill)). *Proof:* each fill read.
- [ ] A variant is the user's control over a section's shape; a shape the slots' own
  content decides is a derived display. The test is what moves the shape
  ([display variant](https://docs.homepages.io/guides/compose-a-template/display-variant)):
  - *The slots' content* (a table's size, how many photos a grid draws, lines or cards, a
    line worded by a link, a mark printed when filled and left out when empty): a derived
    display, no variant. The render reads the slots (`present`, a bound list's length),
    so the user changes the shape by changing the content. A slot that only drops out
    when empty, nothing printed in its place, is listed in the card, which is where the
    user fills it.
  - *The user*: one case draws a slot in another's place (a logo or the street, a map
    or the floor plans), or the same slots in an
    arrangement no slot's content decides (photos as a grid or a carousel). One variant
    the user can switch. Where the cases' slots differ, `when` gates every slot to the
    cases that draw it, an item's fields included; the switch is how the user reaches the
    other case's slots, so the slot that seeds the case is gated too. A `compute` may
    start the case from the content (a logo was picked: the logo case); a user's switch
    then stands. The first case is the one every property can draw, and a case whose
    media is empty draws its null state, the box the user fills. What differs inside a
    case (a table's size, which lines print) the render derives; a slot only some of
    those count-derived layouts print takes a case of its own, computed from that count
    and gated to it, and the user's switch stands.
  - *Hidden* is the exception: only when a case the user picked could print something
    false, and the slot that decides it is in the editor in every case.

  A case's name is its label in the editor's Variation list, so it names what the user
  sees (`few`, `many`), never the data it reads (`units`), and no render-internal layout
  shares a case's name.

  *Proof:* in `homepages dev`, each section whose shape the user moves offers the switch in
  its settings, and each case's card lists only that case's slots.
- [ ] A shape, a visibility or a conditional line watches the most directly related slot:
  the section's own list or field that holds what it counts, or the slot another section
  prints, never the fact upstream of it. A user edits the slot, not the property (a contact
  removed from the back cover, not the listing), so a fact read keeps a shape the page no
  longer prints. A hidden variant never gates the slot it reads, so the field that moves
  the shape stays in the editor in every case. A visibility reads the section's own slots
  too: a hidden section keeps its fields, the editor collapsing it to an edge tab that
  shows it again and opens its panel with every field in place, and that reveal is the
  user's choice, which no later edit overturns. So emptying a section's list hides it, and
  the user adds an item back from the tab. *Proof:* every computed display entry and
  conditional copy reads a slot wherever one holds its subject.

## 9. Styling and behaviour

- [ ] One `@theme`, tokens spent as utilities, one owner per contested property, no
  hard-coded colour or pixel breakpoint; a `styles.css` holds only what utilities
  cannot, and no rule nothing selects ([styling](https://docs.homepages.io/concepts/styling)).
  *Proof:* `check`'s CSS rules; each selector found in the markup.
- [ ] Keyboard and focus on every control, captions as alt text, motion that settles and
  honours reduced motion. *Proof:* walked in `homepages dev` at each declared geometry.
- [ ] An interactive map shows no gesture overlay: it keeps `cooperativeGestures: true`
  (one finger and a plain wheel scroll the page, two fingers pan) and its section's
  stylesheet hides `.mapboxgl-scroll-zoom-blocker` and `.mapboxgl-touch-pan-blocker`.
  *Proof:* the page scrolled over the map on a phone geometry draws no hint.

## 10. Null states

A slot is empty before the fill runs, after a fill that found nothing, and after a user
removes the last item, and the editor selects a section by clicking it: a section that
draws nothing cannot be clicked back. There is no editor-only render, so a null state is
what a visitor sees too.

- [ ] A visible section draws its frame (background, padding, fixed copy) at any content.
  No render branch hides it (`hidden`, `return null`, an empty `<Section>`): staying off
  the page is `display.visibility`'s decision over what it reads, or the user's. *Proof:* each
  section's slots cleared in the playground, the section clickable at each declared geometry.
- [ ] An empty slot whose absence leaves a hole the layout is built around (a media box,
  a floor plan, a map, a carousel, a grid of tiles) draws a null display in the box the
  content takes; one the layout closes around (an optional line, a badge, a secondary
  link) may vanish. *Proof:* the slot cleared in the playground, and `check`'s
  one-empty-slot renders, read for gaps.
- [ ] Empty media draws the media's own placeholder box (retinted by
  `--concrete-image-frame-bg`) at the media's size, with a muted glyph of its kind and
  a few words that balance the section; an empty list draws it inside its own
  `Slot.List`, so a click selects the list. *Proof:* each null state read on the page.
- [ ] A backdrop drawn from a 3D tour's thumbnail never leaves its box bare: some
  providers publish no thumbnail, so the section declares a `photo` / `thumbnail` variant
  whose `compute` reads its tours list (`thumbnail` when any listed tour's record has a
  poster, `renditions.poster`, else `photo`), and a backdrop `image` gated to `photo`,
  picked from the property's photos. The thumbnail case paints the first tour that has
  one. *Proof:* the section switched to `photo` in the playground paints the photo.
- [ ] Null-state words are the visitor's, never the app user's: what the box is for, or
  that it is coming ("Video coming soon", "Floor plans coming soon"), never an
  instruction ("Add a video"). *Proof:* `grep -rniE "\b(add|upload)\b" sections` finds
  no null-state copy.

## 11. The brief

A brief is a request to a writer: what the text is, who reads it, and what it does for
them, said as one would across a desk. It is written once, for every property the
template will meet, and the writer starts from it. The request carries the facts, the
room the text has (its cap, the most its design holds) and the writer, a professional
real estate copywriter working to the brief, so the brief carries what only its author
knows: the piece, this text's place in it, its reader, and its length where that is
shorter than its room.

- [ ] A brief opens with what the text is, as its reader meets it: the opening line of
  the overview, a row's one-line description, the agent's words under a place on the map.
  *Proof:* the first sentence places the text in the piece and says nothing about how it
  is drawn.
- [ ] It names the reader and what the text gives them, as a kind of thing the text says:
  the property's character, the detail that gives the opening its weight, the agent's
  sense of the area. A reader's wish is not a text. *Proof:* read cold beside the slot,
  two writers would begin on the same kind of sentence.
- [ ] Every sentence of a brief describes the text. A fact about its speaker, a note to
  the writer, or the author's reason for a line is read as something to say, and the
  writer says it. *Proof:* each sentence could stand as a description of the finished
  text.
- [ ] Every sentence holds for every property the template will meet, in American English
  as the library writes it. *Proof:* nothing in it is true of one property, place or person
  alone, and the writer echoes no spelling of the brief's own.
- [ ] Where this text's manner differs from the writer's, the brief says how, as the
  nature of the text: who speaks (the agent in the first person, the developer), what
  kind of text it is (a headline is a line, a quote is spoken, a card is glanced at), or
  what it leaves out. *Proof:* strike the line; if the writer alone would write the same
  kind of text, the line goes.
- [ ] Where the text's shape is easier shown than said, the brief gives one example,
  introduced "in the form", made of placeholders rather than any place, feature or name a
  property could have. *Proof:* the example fits every property as written.
- [ ] Where the design reads best shorter than the room its cap gives, the brief says how
  long the text runs, in words, as a copywriter is briefed: a short line of about seven
  words, about seventy words in all. A count of sentences does not hold a writer given room
  (the sentences grow), and a count of characters is the cap's. *Proof:* every written text
  whose cap runs well past the length its design was drawn for names its words in its
  brief.
- [ ] What the text is includes what it leaves out where a writer would otherwise reach
  for it: a quote carries no distance or rating, an opening line no price. *Proof:* each
  such line is true of the text on every property.
- [ ] Where a client's documents may already hold the text (an investment summary, a
  market overview), the brief says it prints word for word from them, as the nature of
  the text, and its cap sits above the length such a document's text runs. *Proof:* every text a document may hold says word for word.
- [ ] An image brief ranks by what the image shows and never asks for a photograph: a
  rendering of the property stands as fully as a photo. *Proof:* no pick brief names a
  photograph as a requirement.
