import { bindItems, compute, facts, fill, image, list, object, process, Section, section, select, Slot, text } from "@homepages/concrete";

import { PROPERTY } from "@/fill-reads";
import { SPEC_LABELS, specLabel } from "./lib/spec-labels";

// The outside flap: the overview's heading, title and two paragraphs at the top, three to
// five spec rows standing on the foot, and the developer's mark under them when the logo is
// filled (the rows then stand 75 higher); the pick takes only a light mark, since a dark one
// would vanish on the flap's dark ground. No variant: an empty logo only drops out, nothing
// printed in its place, so the user uploads a mark from the card. Whether a building's rows
// lead with its residences is the specs pick's, so the rows draw one way for every property.
// Every text's cap is the most the flap holds before something breaks, measured with five
// rows, the developer's mark and the title and paragraph both at their caps (the title four
// lines, the paragraph ten); a one-line text's is the most its line holds.

const BUILDER_MARK =
  "The mark of the company that built or developed the property: a builder's or developer's logo, wordmark or monogram, whose caption reads as lettering or a flat graphic on a plain ground, naming a construction or development firm rather than the building itself. Not the building's own name mark, not a brokerage's or agent's logo, and never a room, a facade, a rendering, a floor plan or signage photographed on site.";

// The pick chooses each row's label; one judgement, the rows and their order.
const SPECS_BRIEF =
  "Choose three to five spec rows for this property, in the order they print: the most useful and attractive figures its facts and documents state, each a label from the list. A building of several units leads with Residences; a single home never shows it. The standard rows are Bed / Bath, Interior and, where the facts give them, Outdoor and Parking; HOA, Lot, Elevator, Year built or Price earn a place only when the facts make them worth highlighting to a buyer. Never a row the facts cannot fill.";

// A row's write sees its row as `element`, the label as `spec`.
const VALUE_BRIEF =
  "The value on the right of one row of the spec list on the brochure's flap, read at a glance beside the row's label, the `spec` its element carries. It is that label's figure and no other row's, as a spec sheet prints it: for residences the count of units, in the form \"<count> Units\"; for bed-bath the bedrooms and baths, in the form \"<beds> / <baths>\", a range across a building's units; for interior the square feet with no unit, a range across a building's units; for outdoor the outdoor space and for parking what parking comes with the home, each in a few words; for hoa the monthly fee; for lot the lot size; for elevator the elevator access; for year-built the year; for price the asking price; for a label a user typed, the figure it names. The bare value alone, never a sentence.";

const spec = select({ label: "Label", values: SPEC_LABELS, creatable: true });
const figure = text.short({ label: "Value", cap: 36, source: fill.write({ reads: [...PROPERTY, spec], brief: VALUE_BRIEF }) });

// Both paragraphs are one slot: they share one design, so the value carries the blank line
// between them and the user moves the break by editing it.
const paragraph = text.long({
  label: "Description",
  cap: 580,
  source: fill.write({
    reads: PROPERTY,
    brief: "The overview on the brochure's flap, under its title, read by a buyer or renter as the brochure opens: two paragraphs, a blank line between them, about seventy words in all. The first says what the residence or building is and what living in it is like, its layout, light and finishes. The second is one sentence on what comes with the home, its parking, storage or outdoor space, and what is close by, the neighborhood or a landmark a local would know. Where the facts give neither, the first paragraph stands alone. It carries no street number and no price.",
  }),
});

const developerLogo = image({
  label: "Developer logo",
  crop: { mode: "free" },
  from: facts.uploads,
  process: [process.cutout()],
  source: fill.pick({
    brief: `${BUILDER_MARK} The flap prints the mark on a dark ground, so judge each mark by the colour its caption gives. Where the mark comes in a light and a dark version, choose the light one. A mark in white or light lettering, or reversed out for a dark ground, is fine. When the mark comes only in a dark version made for a light ground (dark lettering or a dark graphic), produce nothing: it would vanish on the flap. When no upload is a builder's or developer's mark, produce nothing: a wrong mark here is worse than none, and without one the flap shows no developer at all.`,
  }),
});

export const Flap = section(
  {
    key: "flap",
    label: "Flap",
    required: true,
    slots: {
      heading: text.short({ label: "Heading", cap: 50, source: compute(() => "Property overview") }),
      title: text.medium({
        label: "Title",
        cap: 80,
        source: fill.write({
          reads: PROPERTY,
          brief: "The title of the overview on the brochure's flap, over the paragraphs that describe the property, read by a buyer or renter as the brochure opens: what kind of residence or building this is and the setting it stands in. A short line of about seven words rather than a sentence, with no final period and no street number.",
        }),
      }),
      paragraph,
      specs: list({
        label: "Specs",
        min: 3,
        max: 5,
        source: fill.pick({ reads: PROPERTY, brief: SPECS_BRIEF }),
        // The value is also the row's label: its card title in the editor.
        item: object({ label: figure, fields: { spec, figure } }),
      }),
      developerLabel: text.short({ label: "Developer label", cap: 50, source: compute(() => "Developed by") }),
      developerLogo,
    },
  },
  ({ slot, nav }) => {
    const specs = bindItems(slot.specs);
    const withDeveloper = slot.developerLogo.present;
    return (
      <Section id={nav.selfAnchor} className="relative w-612.5 overflow-hidden bg-ink text-white [print-color-adjust:exact]">
        <div className="absolute inset-y-bleed left-bleed right-0">
          <div className="absolute top-50 left-50 flex w-500 flex-col items-start gap-15">
            <Slot.Text slot={slot.heading} as="p" className="text-eyebrow leading-eyebrow tracking-eyebrow text-white-soft uppercase" />
            <Slot.Text slot={slot.title} as="h2" className="w-434 text-title leading-title tracking-title" />
            {/* The blank line between the paragraphs is an empty 21px line of the 14 / 21 note. */}
            <Slot.Text slot={slot.paragraph} as="p" multiline className="text-note leading-note text-white-soft" />
          </div>

          {/* Label left, value right, a rule under each row. */}
          <Slot.List slot={slot.specs} as="dl" className={`absolute left-50 w-500 ${withDeveloper ? "bottom-125" : "bottom-50"}`}>
            {specs.map((row) => (
              <Slot.Object key={row.index} slot={row} as="div" className="flex items-center justify-between gap-24 border-b border-white-rule py-15 whitespace-nowrap">
                <Slot.Select slot={row.spec} as="dt" className="text-eyebrow leading-eyebrow tracking-eyebrow text-white-soft uppercase">{specLabel(row.spec.value)}</Slot.Select>
                <Slot.Text slot={row.figure} as="dd" className="text-value leading-font tracking-value" />
              </Slot.Object>
            ))}
            {/* Empty, the list keeps three ruled rows: the block the layout is built around. */}
            {specs.length === 0 ? [0, 1, 2].map((row) => <div key={row} aria-hidden="true" className="h-58 border-b border-white-rule" />) : null}
          </Slot.List>

          {/* Mounted when empty too, hidden: the editor finds an empty slot by its marker. */}
          <div className={withDeveloper ? "absolute bottom-50 left-50 flex w-500 items-end justify-between" : "hidden"}>
            <Slot.Text slot={slot.developerLabel} as="p" className="text-eyebrow leading-eyebrow tracking-eyebrow whitespace-nowrap text-white-soft uppercase" />
            <Slot.Image slot={slot.developerLogo} alt="" frame={false} fit="contain" className="h-50! w-auto! max-w-200" />
          </div>
        </div>
      </Section>
    );
  },
);
