# Building and updating a template

How a developer and their agent go from a design or a brief to a finished library template,
and how they change one without breaking it. Each stage says what you do and what ends it;
every framework question is answered on the [docs site](https://docs.homepages.io), starting
with [its agent brief](https://docs.homepages.io/agents). What finished means is
[standard.md](./standard.md); what the fixture set draws is [fixtures.md](./fixtures.md).

## Building a template

### 1. Understand the deliverable

Name the format (a website, a deck, a social image), the product (a single listing, a
multi-unit building, a brokerage pitch, an offering) and find the template nearest to it
in the README's index. Read that template first, as the starting point: its README
says what it demonstrates and which fixture draws which case. *Ends when* you can say what
is being made and which template it starts from.

### 2. Plan the end state

From the design or the brief, write down before any code:

- the pages, and the sections on each, with their keys, named once;
- for every element, whether it varies per property (a slot, and where its value comes
  from) or is fixed chrome (literal markup);
- the display variants each section needs;
- the fixture set [fixtures.md](./fixtures.md) requires: three to five sample properties that
  stand for the listings the template serves, the fullest first;
- for each planned section, the library section it is copied from (stage 3);
- the parts, and the order they are built in.

The plan lives in a scratch file or the conversation and is never committed. *Ends when*
the plan is written and the developer has seen it.

### 3. Copy first

**Nothing is written new while a library piece could be copied.** A template is built by
this ladder, in this order, and almost every section starts as a copy of another:

1. **Copy the nearest whole template**, or the sections you need from several, folder by
   folder. The README's index names the copy source per section kind and the template to
   start from by default.
2. **Swap sections.** For each planned section, copy in the closest library section of that
   kind whole, and rename its key and slot ids to the plan's.
3. **Swap pieces.** An island, a helper, a component: take it from whichever library section
   does it best, into the section that needs it.
4. **Delete** every slot, variant, island, helper, style rule and fixture entry the plan
   does not need: what is left is the closest template the library makes with no new code.
5. **Only then edit by hand**, toward the design, part by part (stage 5).

Starting from something with its decisions built in and deleting is easier, and far more
exact, than inventing; the attention the bar demands goes to the differences. *Ends when*
every planned section the library has a kind for exists as a renamed copy, and nothing
unplanned remains.

### 4. Set up the foundation

The workspace (copied, or [scaffolded](https://docs.homepages.io/start/install)); the tokens
and fonts from the design ([theme tokens](https://docs.homepages.io/guides/organize-and-ship/theme-tokens),
[ship a font](https://docs.homepages.io/guides/organize-and-ship/ship-a-font)); the assets the
template owns; a sample property that fits the product
([add one](https://docs.homepages.io/guides/preview-your-work/add-a-sample-property)) and the
fixture files the plan names. *Ends when* `homepages dev` renders every page.

### 5. Build one part at a time

A part is a section, an island, a page or a fixture group. Build each with
[`homepages dev`](https://docs.homepages.io/reference/cli/dev) running, and end it in browser
verification (stage 6) before the next begins. Where your agent can run subagents, each part
is one subagent, handed the plan and the slice of the design it implements; the session that
integrates them re-verifies the whole once the parts land. One pass over a whole template
loses the small details that matter most. *Ends when* every part has passed stage 6.

### 6. Verify each part in a real browser

Nothing is done until you have seen it work. For the part just built:

- open it in a real browser, in the [playground](https://docs.homepages.io/guides/preview-your-work/use-the-playground)'s
  canvas and in its live view (a deck or an image has no live view: its canvas and its
  download);
- exercise every interaction it has: click, keyboard, hover, scroll, resize;
- at every screen size the template or the design covers, or the frame a rendered format
  declares;
- on every fixture that draws the part.

The agent drives the browser itself with whatever it has. An agent with no browser lists
exactly what to look at, at which size and on which fixture, and asks the developer to
confirm before going on. Fix what you find in the part, then verify it again. This happens
as each part is made, never as a sweep at the end. *Ends when* the part matches the plan
(and the design, below) everywhere it was checked.

### 7. Fixtures and check

The fixture set [fixtures.md](./fixtures.md) asks for, each fixture walked as in stage 6;
[`homepages check`](https://docs.homepages.io/reference/cli/check) green, fixing each failure by
its [rule](https://docs.homepages.io/rules); the README written to [standard.md](./standard.md)
§ 5, its fixture list included. *Ends when* `check` is green and the README is true.

### 8. Prove the fill in the playground

With `npm run dev` running, run the playground's Fill over a content fixture on a real
property. Judge it slot by slot: filled as a fill should be, the right variant, the right
media, every brief as the standard's § 11 defines it: what the text is, who reads it, what it gives them, where its manner departs
([phrase a brief](https://docs.homepages.io/guides/source-a-value/phrase-a-brief)). Tune and
fill again. *Ends when* a filled fixture reads as a finished piece.

The playground's Fill arrives in a coming release of `@homepages/concrete`. Until the
template's Concrete has it, this stage ends at a green `check`, and HomePages judges the
fill once it has the template.

### 9. Hand it back

With `check` green and the template proven in the playground, hand it back as your
repository's README says. Nothing else is yours to do: getting the template to customers
is HomePages'. *Ends when* the template is handed back.

## Working from a design

This applies only when the developer supplies a design, in whatever form: a design file, an
HTML page, images, a reference site. With one, the bar is pixel parity across sections,
states and screen sizes.

- **Inventory it first.** Which screens, screen sizes and states (hover, open, empty, error)
  it draws, what its annotations say, which parts of the plan each screen covers, and what
  it is silent on.
- **Plan from it.** Pages, sections, keys and the slot schema are read off it in stage 2;
  tokens and fonts in stage 4. Choose each copy source in stage 3 by how close it already
  is to the design.
- **Keep it beside every part.** The part's slice of the design is in front of the agent
  while it builds and while it verifies. Compare the rendered part with it side by side, at
  each screen size and state the design draws, and fix every difference (spacing, type,
  colour, radius, shadow, alignment, motion) before the part is done.
- **Where the design is silent**, derive from the nearest state or size it does draw, and
  list each derivation in the plan for the developer to confirm. Never invent a state the
  design would have drawn differently.

**Without a design**, the nearest library template and [standard.md](./standard.md) are the
reference, and the same per-part verification runs against them.

## Updating a template

Enter the process at stage 2, with the change as the end state, and climb the stage 3
ladder for anything new: a section the template lacks is copied from the library before it
is written.

- **Section keys and slot ids never change** once a template is live. They are its
  identity: a renamed key mints a new section and orphans the content every deliverable
  holds ([sections](https://docs.homepages.io/concepts/sections)), and a slot id is held
  to the same rule. Change what a section renders, never what it is called.
- Every fixture the change reaches is updated, and the set still stands for the listings the
  template serves; a case the change adds is tested by an edit in the playground.
- Then stages 5 to 9 as above: build in parts, verify each, `check`, fill, hand back.

Crossing a framework major is its own change, made before this one and never with it
([cross a major](https://docs.homepages.io/guides/organize-and-ship/cross-a-major)).
