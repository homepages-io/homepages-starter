import "./styles.css";

import { compute, facts, fill, image, list, object, Section, section, text } from "@homepages/concrete";
import { PROPERTY } from "@/fill-reads";

import { Hero } from "@/sections/hero/section";
import GalleryCarousel from "./GalleryCarousel.island";

// A photo row's `caption` is its title, under the photo on the strip and again in the
// viewer; `description` is the viewer's supporting line alone.
const photo = image({ label: "Photo", from: facts.property_media });
const caption = text.short({
  label: "Title",
  cap: 40,
  source: fill.write({
    reads: [...PROPERTY, photo],
    brief: "The title of this photo, under it on the gallery strip and again in the fullscreen viewer, for a visitor moving through the photos: a short noun-phrase label naming the one subject in the frame, with no final punctuation. Answer with the bare value alone, never a sentence.",
  }),
});

export const Gallery = section(
  {
    key: "gallery",
    label: "Gallery",
    slots: {
      section_title: text.medium({
        label: "Section title",
        cap: 90,
        source: compute(() => "Gallery"),
      }),
      photos: list({
        label: "Gallery photos",
        max: 40,
        // No floor: a minimum makes the pick pad a short answer with the hero's photo,
        // and a pool at or below it is accepted whole, in source order.
        source: fill.pick({
          reads: [...PROPERTY, Hero.slots.hero_image],
          brief: "Every photograph or render of this property itself — its rooms, its facade, its outdoor spaces, its amenities. Exclude a logo, a wordmark, a flyer, a floor plan, a document scan, any frame whose caption reports no discernible content, and anything else that is not a picture of this property. Exclude as well the photo the hero already shows (hero.hero_image in reads): the visitor has just scrolled past it. This is a complete tour, not a highlight reel: keep EVERY candidate that survives those exclusions, including several shots of one room. Do not thin the set for variety. Then return what is left as a walk through the property: approach and exterior, entry, living spaces, kitchen and dining, bedrooms, bathrooms, then outdoor spaces and amenities, with shots of the same room next to each other. However few survive, return every one of them; when nothing survives the exclusions, return no photographs at all.",
        }),
        item: object({
          label: caption,
          fields: {
            photo,
            caption,
            description: text.medium({
              label: "Description",
              cap: 180,
              source: fill.write({
                reads: [...PROPERTY, photo],
                none: true,
                brief: "The caption beside this photo in the fullscreen viewer, read by a visitor looking at it large: what this space adds to the property and how it lives, which the photo alone cannot say. When the property's facts add nothing to this photo, answer with nothing.",
              }),
            }),
          },
        }),
      }),
    },
  },
  ({ slot, nav }) => (
    <Section id={nav.selfAnchor} className="bg-background text-ink lg:[container-type:inline-size]">
      <div className="flex w-full flex-col px-3 py-12 bp390:px-4 lg:!px-0 lg:py-20 bp1440:!py-[6.25rem] bp1920:!py-[9.375rem]">
        <GalleryCarousel bindings={slot} />
      </div>
    </Section>
  ),
);
