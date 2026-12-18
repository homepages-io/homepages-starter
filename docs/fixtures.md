# Fixtures

A fixture is one sample property plus what a fill would write on it, across the whole
template. It is dev data: `homepages dev` renders it, an edit in its playground saves into
it, `homepages check` grades the template against it, and nothing the fixture list reaches
is ever published. Fixtures are data, JSON documents that nothing evaluates. The framework
side is the docs site's: [the concept](https://docs.homepages.io/concepts/fixtures),
[the reference](https://docs.homepages.io/reference/fixtures) and
[Write a fixture](https://docs.homepages.io/guides/preview-your-work/write-a-fixture).
This page is how a library template's set is chosen, named and laid out.

## The set

The set is for the person testing the template in the playground. Each fixture is a
real listing, filled the way a fill would fill it, and the whole set can be read at a
glance.

- **Three to five properties, one content fixture each.** Pick the sample properties
  that stand for the listings the template serves. Start with the fullest one. Add the
  other kinds it serves, such as a building of many units beside a single home, or a
  rental beside a sale. Add the library's thin listing (`sparse-listing`) where the
  template serves listings that arrive with little.
- **The first fixture is the fullest property.** `homepages check` makes its synthesized
  renders from the first fixture: each slot emptied in turn, and each display case
  switched in turn. So the first fixture must show every section the template has
  ([what it covers](https://docs.homepages.io/guides/preview-your-work/edge-state-fixture#know-what-homepages-check-already-covers)).
- **No stress, unfilled or edge-case fixtures.** A state that a few edits in the
  playground reach is tested by making those edits on a real fixture. Examples are a
  headline at its cap, one contact fewer, a section switched off, the other display
  case, or a missing photo. `check` already renders each slot empty and each display
  case, and no fixture needs to draw either for it.
- **A design listing is one of the properties.** When a template is built to a design
  and a comparison tool reads the design's own listing (its photos, facts and copy),
  that listing is one more property. It counts toward the five.

## Naming

A content fixture is named for the property it is on, and so is its file. The fixture
on `condo-building` is `condo-building.json`, so the playground's Property and Content
menus show the same name. A library property keeps its slug. A design listing is named
for its street, in kebab-case (`sixty-williams`). The file name is the fixture's one
name: the playground lists it by that name, so renaming the file renames the fixture.

## The file shape

`template.ts` names the fixture list (`fixtures: "./fixtures/index.json"`), and the list
names every document:

```
fixtures/
  index.json                the fixture list: every property, then every content fixture
  <property>.json           one content fixture: the property it is on, its content by instance
  properties/<property>/    a property: property.json, README.md, sources.json, library.json,
                            media/, and evidence/ where the template keeps one
```

The list names the property documents under `properties` and the content fixtures under
`fixtures`. Each is in the order the playground offers them, with the fullest first:

```json
{
  "properties": [
    "properties/condo-building/property.json",
    "properties/lake-condo/property.json",
    "properties/sparse-listing/property.json"
  ],
  "fixtures": ["condo-building.json", "lake-condo.json", "sparse-listing.json"]
}
```

A content fixture names the property document it is on. It holds its `content` keyed by
section instance id: `<section key>-1`, and `-2` for a second placement of the same
section.

```json
{
  "property": "properties/condo-building/property.json",
  "content": {
    "header-1": {
      "slots": {
        "hero_image": { "url": "media/exterior-front.jpg", "alt": "The building from Twentieth Street" },
        "property_name": "618 Twentieth",
        "tagline": "Eleven new residences in Dogpatch"
      }
    },
    "realtor-1": {
      "slots": { "intro": "Cutwater Residential's new-development team, led by Maren Solberg." }
    }
  }
}
```

Every value is in its one form, the form a section receives. A photo, a video, a tour, a
document and a place are each their parts. A file is named by its `url`, its address
under its property's folder (`media/exterior-front.jpg`). A link is named by the link
itself. In the property document, an upload is its value with its `id` and the media
type it holds as `option` beside it. A pick (`property_media`, `hero`, a unit's plan) is
the upload's id. A contact's headshot is its value, its type stated as `kind`: it holds
one media type, never a choice.

```json
{
  "uploads": [
    { "id": "exterior-front", "option": "image", "url": "media/exterior-front.jpg", "account": "The building at dusk" },
    { "id": "walkthrough", "option": "video", "url": "media/walkthrough.mp4", "poster": { "url": "media/walkthrough-poster.jpg" } }
  ],
  "property_media": ["exterior-front", "walkthrough"],
  "hero": "exterior-front"
}
```

`fixtures` lists the content fixtures in the README's order, so the README's fixture list
maps one to one onto the files. There is no aggregate file named after the format, and no
fixture content inside a section folder: a section's sample content is its instance in a
content fixture.

## Properties

- **Every property is a sample property, copied in** with `homepages property add`
  ([Add a sample property](https://docs.homepages.io/guides/preview-your-work/add-a-sample-property)).
  The only exception is a design listing.
- **A copied property may gain what the template's sections need sourced.** One example
  is a document whose text states a figure a section shows. Add it to the copy, record
  in the folder's `README.md` what this copy carries that the library's does not, and
  add a `sources.json` row for every file you add. The copy keeps its slug.
- **No second copy of a property.** A state the set's properties do not reach is reached
  by an edit in the playground, and `check` reaches the empty slots and display cases
  itself. Facts change in the property, never through a content fixture
  ([Edit it](https://docs.homepages.io/guides/preview-your-work/add-a-sample-property#edit-it)).

## Filling a fixture

- **Fill what a real fill would fill.** State the slots a fill of that property would
  write, from what the property carries: its description and what its documents state.
  Leave a slot empty only where that fill would, and never invent a figure nothing in
  the property sources. Which slots a fixture may state:
  [State what a fill would write](https://docs.homepages.io/guides/preview-your-work/write-a-fixture#state-what-a-fill-would-write-and-nothing-else).
- **Leave every display case as the fill leaves it.** A fixture states a section's
  `variant` or `enabled` only where the fill would. Any other case is the user's switch,
  made in the playground.
- **A link where production links, a file where production uploads.** Place photos and
  linked video and tour thumbnails are URLs. Property photos, floor plans, video posters,
  documents, headshots and logos are files in the property's `media/`. A link must load
  when you write it, from a host that permits hotlinking.
- **Points of interest are research.** They are fill output, so they are stated in the
  content fixture, not on the property. Each row is a real place near the address,
  stated as its parts ([value shapes](https://docs.homepages.io/reference/value-shapes)),
  with its distance measured from the property's coordinates. A part is `null` only where
  the provider has nothing for that kind of place. Its `photo` is an image value whose
  `url` is the photo's link, and the credit is its `photo_credit`. A photo is freely
  licensed and never shows another business's name; a row with no photo beats a
  look-alike.

## The README's fixture list

Every template's README lists every fixture by its name, one line each. A line says what
the listing is and what in the template it shows, so a reader knows which fixture to open
for what they want to test:

```
- condo-building: eleven residences for sale; the many-unit table, two tours, a five-agent team
- lake-condo: one residence with a fact sheet; the single-home layout
- sparse-listing: phone photos and one sentence; the thin end, an agent with no headshot
```

## Held in review, not by `check`

`homepages check` grades what each fixture states, and it synthesises every slot's empty
case and every section's display cases ([rules](https://docs.homepages.io/rules)). It
cannot see whether the set stands for the listings the template serves, or whether each
fixture reads as a real fill. The author covers that, and the reviewer confirms it
against the README's fixture list.
