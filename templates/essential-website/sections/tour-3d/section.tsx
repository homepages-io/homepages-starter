import {
  compute,
  facts,
  fill,
  image,
  list,
  object,
  Section,
  section,
  select,
  text,
  tour,
} from "@homepages/concrete";
import { PROPERTY } from "@/fill-reads";
import { Hero } from "@/sections/hero/section";

import Tour3DExplorer from "./Tour3DExplorer.island";

const tourField = tour({ label: "3D tour", from: facts.property_media });
const title = text.short({
  label: "Title",
  cap: 40,
  source: fill.write({
    reads: [...PROPERTY, tourField],
    brief: "The title of this 3D tour in the tour picker, for a visitor choosing which to open: a short label naming what the tour walks through, read from the tour itself and the property's facts, such as the whole property, the grounds, an amenity floor or one residence, with a unit's name only where the tour is that unit. Answer with the bare value alone, never a sentence.",
  }),
});

const entries = list({
  label: "Tours",
  max: 8,
  source: fill.pick({
    reads: PROPERTY,
    brief: "Every 3D tour of this property, one row per tour. Put the broadest walkthrough first — the whole building, the grounds, or the lead residence — since its thumbnail is the section's backdrop, then the rest in the order the property presents them. Do not assume one tour per unit, and do not assume every tour is of a unit. Keep every tour; drop none.",
  }),
  item: object({
    label: title,
    fields: {
      tour: tourField,
      title,
      description: text.medium({
        label: "Description",
        cap: 160,
        source: fill.write({
          reads: [...PROPERTY, tourField],
          none: true,
          brief: "The line under this tour's title in the tour picker, for a visitor choosing which to open: the spaces the walkthrough covers, as a caption, read from the tour itself. A residence's beds, baths or size appear only where the tour is that residence and the property states them. When the tour shows none of its spaces, answer with nothing.",
        }),
      }),
    },
  }),
});

// The 3D tour band and the picker it opens. One row per submitted tour, not per
// residence: a tour may be the whole building, an amenity, or one unit. Hidden while
// the Tours list is empty. The island opens the picker only when there is more than one
// tour to choose between; with one tour, Explore opens it directly.
//
// The variant is the band's backdrop: the first tour that has a thumbnail, or a photo of
// the property. A provider that publishes no thumbnail (CloudPano, Biganto) would leave
// the band a flat wash, so the case starts on the photo when no listed tour has one.
export const Tour3D = section(
  {
    key: "tour-3d",
    label: "3D tour",
    display: {
      visibility: select({
        values: ["visible", "hidden"],
        source: compute({ reads: [entries] }, (rows) => ((rows ?? []).length > 0 ? "visible" : "hidden")),
      }),
      variant: select({
        values: ["photo", "thumbnail"],
        source: compute({ reads: [entries] }, (rows) =>
          (rows ?? []).some((row) => row.tour?.poster != null) ? "thumbnail" : "photo",
        ),
      }),
    },
    slots: {
      headline: text.short({
        label: "Headline",
        cap: 40,
        source: compute(() => "Step Inside"),
      }),
      backdrop: image({
        label: "Backdrop photo",
        when: "photo",
        // The band's frame is the hero's: 16:9 from `lg`, about 4:5 below it.
        crop: { mode: "locked", aspect: 16 / 9, aspectLabel: "16:9", mobile: { aspect: 4 / 5, breakpoint: 1024 } },
        from: facts.property_media,
        source: fill.pick({
          reads: [Hero.slots.hero_image],
          brief: "One photo to sit full width behind the words \"Step Inside\" and the button that opens the 3D tour, under a dark wash. Choose a wide, well-lit interior that draws a visitor in, the main living space preferred; otherwise the strongest exterior. Never a floor plan, a map, a document, a logo or a close detail, and not the photo the hero already shows (hero.hero_image in reads).",
        }),
      }),
      entries,
    },
  },
  ({ slot, nav, variant }) => (
    <Section id={nav.selfAnchor} className="bg-background text-ink">
      <div className="w-full px-3 pb-12 bp390:px-4 md:px-5 lg:px-4 lg:pb-20 bp1440:!px-5 bp1440:!pb-[6.25rem] bp1920:mx-auto bp1920:max-w-[95rem]  bp1920:!pb-[9.375rem] bp1920:!px-0">
        <Tour3DExplorer bindings={slot} variant={variant} />
      </div>
    </Section>
  ),
);
