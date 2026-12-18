import { compute, type CropConfig, facts, fill, image, Section, section, select, Slot, text } from "@homepages/concrete";

import { PhotosGlyph } from "@/components/icons";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { PROPERTY } from "@/fill-reads";
import { Cover } from "../cover/section";
import { type PhotoLayout, photoLayout } from "./lib/photo-layout";

// The inside left panel: five photos, or three with the heading and overview, or one with
// them (the variant, since each case draws its own boxes and only two draw the text; the
// user chooses the layout, which starts from how many grid boxes the picks filled). Each
// box is its own slot at its own locked crop, since the boxes differ.

const crop = (width: number, height: number) => ({ mode: "locked", aspect: width / height, aspectLabel: `${width} × ${height}` }) as const satisfies CropConfig;

const NOT_PLACED = "Never the cover's photograph and never one already placed in an earlier box (their ids are in reads).";
const DECLINE = "When no distinct, strong photograph remains, pick nothing: an empty box is the decision to draw fewer photos.";

// The grid's five picks run in this order, each reading the cover and every earlier pick
// so its brief can name the exclusion (a fill sees exactly its reads).
const GRID = ["three", "five"] as const;
const wide = image({
  label: "Top photo",
  when: GRID,
  crop: crop(500, 255),
  from: facts.property_media,
  source: fill.pick({
    brief: `The property's most striking wide photograph after the cover: a main living space or a view, in landscape. ${NOT_PLACED} ${DECLINE}`,
    reads: [facts.uploads, Cover.slots.heroPhoto],
  }),
});
const photoA = image({
  label: "Middle left photo",
  when: GRID,
  crop: crop(305, 255),
  from: facts.property_media,
  source: fill.pick({ brief: `A second room at its best: the kitchen, or the dining room. ${NOT_PLACED} ${DECLINE}`, reads: [facts.uploads, Cover.slots.heroPhoto, wide] }),
});
const photoB = image({
  label: "Middle right photo",
  when: GRID,
  crop: crop(180, 255),
  from: facts.property_media,
  source: fill.pick({
    brief: `A room or detail that reads cropped tall and narrow: a stair, a bath, a doorway. ${NOT_PLACED} ${DECLINE}`,
    reads: [facts.uploads, Cover.slots.heroPhoto, wide, photoA],
  }),
});
// The bottom row runs narrow then wide, the reverse of the row above it.
const photoC = image({
  label: "Bottom left photo",
  when: "five",
  crop: crop(180, 260),
  from: facts.property_media,
  source: fill.pick({
    brief: `An outdoor space or a detail that reads cropped tall and narrow: a terrace, a balcony, a finish. ${NOT_PLACED} ${DECLINE}`,
    reads: [facts.uploads, Cover.slots.heroPhoto, wide, photoA, photoB],
  }),
});
const photoD = image({
  label: "Bottom right photo",
  when: "five",
  crop: crop(305, 260),
  from: facts.property_media,
  source: fill.pick({ brief: `A bedroom or another private room, well lit. ${NOT_PLACED} ${DECLINE}`, reads: [facts.uploads, Cover.slots.heroPhoto, wide, photoA, photoB, photoC] }),
});

type PhotoKey = "lead" | "wide" | "photoA" | "photoB" | "photoC" | "photoD";

// Each case's boxes, design px in the trim: the boxes each image slot's `when` names.
const BOXES: Readonly<Record<PhotoLayout, readonly { key: PhotoKey; box: string }[]>> = {
  one: [{ key: "lead", box: "top-50 left-50 h-450 w-500" }],
  three: [
    { key: "wide", box: "top-50 left-50 h-255 w-500" },
    { key: "photoA", box: "top-320 left-50 h-255 w-305" },
    { key: "photoB", box: "top-320 left-370 h-255 w-180" },
  ],
  five: [
    { key: "wide", box: "top-50 left-50 h-255 w-500" },
    { key: "photoA", box: "top-320 left-50 h-255 w-305" },
    { key: "photoB", box: "top-320 left-370 h-255 w-180" },
    { key: "photoC", box: "top-590 left-50 h-260 w-180" },
    { key: "photoD", box: "top-590 left-245 h-260 w-305" },
  ],
};
export const Left = section(
  {
    key: "left",
    label: "Inside left",
    required: true,
    display: {
      // Starts from how many grid boxes the picks filled; the user may switch to any layout.
      // `one` leads, so a failed compute lands on the case every property can draw.
      variant: select({
        values: ["one", "three", "five"],
        source: compute({ reads: [wide, photoA, photoB, photoC, photoD] }, (...grid) => photoLayout(grid)),
      }),
    },
    slots: {
      lead: image({
        label: "Photo",
        when: "one",
        crop: crop(500, 450),
        from: facts.property_media,
        source: fill.pick({
          brief: "The single best photograph of the property after the cover: the room or view a buyer remembers. Never the cover's photograph (its id is in reads).",
          reads: [facts.uploads, Cover.slots.heroPhoto],
        }),
      }),
      wide,
      photoA,
      photoB,
      photoC,
      photoD,
      heading: text.short({ label: "Heading", when: ["one", "three"], cap: 50, source: compute(() => "Property overview") }),
      // The title sets two lines at the most, the overview five: the block under the
      // three-photo grid ends at the panel's bottom margin, so these caps are also the most
      // the panel holds (measured, both at their caps together, a line short of the trim's
      // safe line); there is no room to give a user more here.
      title: text.medium({
        label: "Title",
        when: ["one", "three"],
        cap: 64,
        source: fill.write({
          reads: PROPERTY,
          brief: "The title under the photographs on the brochure's inside left panel, read by a buyer or renter who has just opened it: the property's character, its architecture or setting and how it lives now. A line rather than a sentence, with no final period.",
        }),
      }),
      overview: text.long({
        label: "Overview",
        when: ["one", "three"],
        cap: 360,
        source: fill.write({
          reads: PROPERTY,
          brief: "The paragraph that introduces the property on the brochure's inside left panel, under its title, read by a buyer or renter who has just opened it: what and where the property is, then its architecture and the layout, light and finish of its interiors.",
        }),
      }),
    },
  },
  ({ slot, nav, variant }) => {
    const layout: PhotoLayout = variant;
    const drawn = BOXES[layout];
    const largest = drawn[0];
    const allEmpty = drawn.every((entry) => !slot[entry.key].present);
    return (
      <Section id={nav.selfAnchor} className="relative w-612.5 overflow-hidden bg-white text-ink [print-color-adjust:exact]">
        <div className="absolute inset-y-bleed left-bleed right-0">
          {drawn.map((entry) => (
            <Slot.Image key={entry.key} slot={slot[entry.key]} frame={false} fit="cover" className={`concrete-image-frame absolute overflow-hidden rounded-tile ${entry.box}`} />
          ))}
          {/* With every drawn box empty, the words sit in the largest. */}
          {largest && allEmpty ? (
            <MediaPlaceholder icon={<PhotosGlyph className="size-20" />} label="Photos coming soon" className={`pointer-events-none absolute text-ink-dim ${largest.box}`} />
          ) : null}

          {layout === "five" ? null : (
            <div className="absolute top-604 left-50 w-500">
              <Slot.Text slot={slot.heading} as="p" className="text-eyebrow leading-eyebrow tracking-eyebrow uppercase text-ink-muted" />
              <Slot.Text slot={slot.title} as="h2" className="mt-15 text-title leading-title tracking-title" />
              <Slot.Text slot={slot.overview} as="p" className="mt-20 text-note leading-note text-ink-muted" />
            </div>
          )}
        </div>
      </Section>
    );
  },
);
