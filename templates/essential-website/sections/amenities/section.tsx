import {
  compute,
  document,
  facts,
  fill,
  list,
  object,
  Section,
  section,
  select,
  text,
} from "@homepages/concrete";
import { PROPERTY } from "@/fill-reads";

import AmenitiesMotion from "./AmenitiesMotion.island";
import { AMENITY_ICON_OPTIONS, HIGHLIGHT_IMAGE_OPTIONS, HIGHLIGHT_SUBJECTS, ICON_GUIDE } from "./lib/catalog";

// The amenities band: the introduction, the highlight cards, the amenity list and the
// brochure download. A highlight's photo is a baked still (lib/catalog.ts), picked by
// key like an amenity's icon, and each card's copy is written from the still it shows.
const photo = select({
  label: "Photo",
  values: HIGHLIGHT_IMAGE_OPTIONS,
});
const title = text.short({
  label: "Title",
  cap: 40,
  source: fill.write({
    reads: [...PROPERTY, photo],
    brief: "The title of a highlight card, naming the subject its library photo shows as this property has it: a label of two or three words with no final punctuation. Answer with the bare value alone, never a sentence.",
  }),
});

const highlightFeatures = list({
  label: "Highlight features",
  min: 0,
  max: 6,
  source: fill.pick({
    reads: PROPERTY,
    brief: "Choose three to five highlights best supported by the facts, most clearly evidenced first — each a feature of this property the facts give evidence of, shown by the one library image its card carries. Never choose two that say the same thing about the property.",
  }),
  item: object({
    label: title,
    fields: {
      photo,
      title,
      subtitle: text.short({
        label: "Subtitle",
        cap: 60,
        source: fill.write({
          reads: [...PROPERTY, photo],
          brief: "The line printed under a highlight card's title: one short phrase on this highlight at this property, carrying the detail the title does not, with no subject, no verb and no final period. Answer with the bare value alone, never a sentence.",
        }),
      }),
    },
  }),
});

// The pick chooses one glyph per row and each name is written for its glyph. A pick is
// unique, the structural half of distinctness (near-duplicate names share a glyph), at
// the cost that the editor offers each glyph to one row.
const icon = select({
  label: "Icon",
  values: AMENITY_ICON_OPTIONS,
});
const label = text.short({
  label: "Label",
  cap: 32,
  source: fill.write({
    reads: [...PROPERTY, icon],
    brief: "The name of the amenity this row presents, the one its icon was chosen to depict, as a feature sheet prints it: a label of two or three words in sentence case with no final period, carrying the one quality that sets it apart at this property where the facts give one. Answer with the bare value alone, never a sentence.",
  }),
});

export const Amenities = section(
  {
    key: "amenities",
    label: "Amenities",
    slots: {
      introduction: object({
        label: compute(() => "Introduction"),
        fields: {
          section_title: text.medium({
            label: "Section title",
            cap: 90,
            source: compute(() => "Features, finishes and amenities"),
          }),
          // Folds behind a Read more at the 220 characters it was drawn for
          // (components/AnimatedDescription.tsx); its cap is about three folds.
          description: text.long({
            label: "Introduction",
            cap: 660,
            source: fill.write({
              reads: PROPERTY,
              brief: "The short introduction above the property's features and amenities, read by a visitor about to go through the lists beneath it, in about thirty words: the notable qualities or patterns of the property's amenities as a whole, giving an attractive and natural impression of the place rather than an inventory, and leaving the amenities themselves to the lists.",
            }),
          }),
        },
      }),
      brochure: document({
        label: "Brochure",
        from: facts.uploads,
        source: fill.pick({ brief: "The property marketing brochure visitors can download." }),
      }),
      highlight_features: highlightFeatures,
      amenities: list({
        label: "Amenities",
        min: 1,
        max: 12,
        source: fill.pick({
          reads: PROPERTY,
          brief: `Choose four to eight amenities best supported by the facts — those the facts clearly show first, then ones safely typical of a property like this — and for each, the icon a visitor would read as that amenity; where none suits it exactly, the one closest in subject. An amenity is a feature a buyer or renter would seek out: never the building's architecture, style or size, and never a room every home has (a bedroom, a living room) unless the facts single it out. Fewer strong rows beat filler. Prefer a spread across the residence and the building over several rows about one room. Every row is a different subject: never name the same amenity twice, and never two that would say the same thing about this property (the finishes and the cabinetry or flooring that make them up; the appliance package and the kitchen it sits in; the private outdoor space and the grounds around it; the views and the light through the same windows). Never name one the photo cards beside this list already show (${HIGHLIGHT_SUBJECTS}), and never the location — walkability, transit, shops and schools belong to the neighborhood section. Each icon, with the amenities it suits: ${ICON_GUIDE}.`,
        }),
        item: object({
          label: label,
          fields: {
            icon,
            title: label,
            detail: text.short({
              label: "Detail",
              cap: 40,
              source: fill.write({
                reads: [...PROPERTY, icon],
                brief: "The short qualifier printed after the amenity's name: where, how many or for whom, carrying what the name does not, as a phrase with no subject, no verb and no final period. Answer with the bare value alone, never a sentence.",
              }),
            }),
          },
        }),
      }),
    },
  },
  ({ slot, nav }) => (
    <Section id={nav.selfAnchor} className="scroll-mt-17 lg:[container-type:inline-size] overflow-x-clip bg-background text-ink bp390:scroll-mt-17.5 bp1440:scroll-mt-20">
      <div className="flex w-full flex-col px-3 pb-12 pt-0 bp390:px-4 max-lg:md:px-5 lg:px-4 lg:pb-20 bp1440:px-5 bp1440:pb-[6.25rem] bp1920:mx-auto bp1920:max-w-[95rem] bp1920:px-0 bp1920:pb-[9.375rem]">
        <AmenitiesMotion bindings={slot} />
      </div>
    </Section>
  ),
);
