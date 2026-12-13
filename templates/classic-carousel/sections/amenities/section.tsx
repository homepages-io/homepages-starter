// The feature slide: a titled trio of photo cards (image, name, blurb) over a stack of
// amenity rows. The trio is three objects, not a list, since each card has a fixed cell
// and its own pick brief; the rows are the one open-ended list. A card's name and words
// and a row take the most their one line holds; the title's cap is the most the slide
// holds over four rows at theirs, and its own length is its brief's.
import { compute, facts, fill, image, list, object, row, Section, section, Slot, text } from "@homepages/concrete";
// Per-icon modules, not the `lucide-react` barrel: see ../../lucide-icons.d.ts.
import Check from "lucide-react/dist/esm/icons/check.mjs";
import ImageIcon from "lucide-react/dist/esm/icons/image.mjs";

import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { SlideFooter } from "@/components/SlideFooter";
import { SlideHeader } from "@/components/SlideHeader";
import { PROPERTY } from "@/fill-reads";
import { bandCity, bandName } from "@/lib/wordmark";

// The primary contact, the first row in the user's order in Details. Hidden: a top-level
// row draws no marker to choose another with.
const agent = row({
  label: "Agent",
  hidden: true,
  from: facts.contacts,
  source: compute({ reads: [facts.contacts] }, (contacts) => contacts[0] ?? null),
});

const feature_1_image = image({
  label: "Feature 1 photo",
  crop: { mode: "locked", aspect: 3 / 4, aspectLabel: "3:4" },
  from: facts.property_media,
  source: fill.pick({ brief: "A photo showing the property's single strongest amenity or finish." }),
});

const feature_2_image = image({
  label: "Feature 2 photo",
  crop: { mode: "locked", aspect: 3 / 4, aspectLabel: "3:4" },
  from: facts.property_media,
  source: fill.pick({ brief: "A photo showing a second, different amenity — lifestyle over structure." }),
});

const feature_3_image = image({
  label: "Feature 3 photo",
  crop: { mode: "locked", aspect: 3 / 4, aspectLabel: "3:4" },
  from: facts.property_media,
  source: fill.pick({ brief: "A photo showing a third amenity, distinct from the first two." }),
});

export const Amenities = section(
  {
    key: "amenities",
    label: "Amenities",
    required: true,
    slots: {
      agent,
      name: text.short({ label: "Property name", required: true, cap: 35, source: compute({ reads: [facts.address], requires: [facts.address.street] }, bandName) }),
      city: text.short({ label: "City", required: true, cap: 22, source: compute({ reads: [facts.address.city], requires: [facts.address.city] }, bandCity) }),
      title: text.short({
        label: "Title",
        cap: 80,
        source: fill.write({
          reads: PROPERTY,
          brief: "The title of the amenities slide, read by someone ready to look closer at the property: a plain invitation to learn more, naming the kind of property, in one line of about six words with no final period.",
        }),
      }),
      feature_1: object({
        label: compute(() => "Feature 1"),
        fields: {
          image: feature_1_image,
          name: text.short({
            label: "Feature 1 name",
            cap: 22,
            source: fill.write({
              reads: [...PROPERTY, feature_1_image],
              brief: "The name on the first of the slide's three feature cards, glanced at under its photo: the amenity or finish that photo shows, as a label of one or two words in Title Case. Answer with the bare value alone, never a sentence.",
            }),
          }),
          blurb: text.short({
            label: "Feature 1 blurb",
            cap: 25,
            source: fill.write({
              reads: [...PROPERTY, feature_1_image],
              brief: "The words under the name on the first feature card, glanced at beside it: what sets this amenity apart at this property, as a phrase of two or three words in sentence case. Answer with the bare value alone, never a sentence.",
            }),
          }),
        },
      }),
      feature_2: object({
        label: compute(() => "Feature 2"),
        fields: {
          image: feature_2_image,
          name: text.short({
            label: "Feature 2 name",
            cap: 22,
            source: fill.write({
              reads: [...PROPERTY, feature_2_image],
              brief: "The name on the second of the slide's three feature cards, glanced at under its photo: the amenity or finish that photo shows, as a label of one or two words in Title Case. Answer with the bare value alone, never a sentence.",
            }),
          }),
          blurb: text.short({
            label: "Feature 2 blurb",
            cap: 25,
            source: fill.write({
              reads: [...PROPERTY, feature_2_image],
              brief: "The words under the name on the second feature card, glanced at beside it: what sets this amenity apart at this property, as a phrase of two or three words in sentence case. Answer with the bare value alone, never a sentence.",
            }),
          }),
        },
      }),
      feature_3: object({
        label: compute(() => "Feature 3"),
        fields: {
          image: feature_3_image,
          name: text.short({
            label: "Feature 3 name",
            cap: 22,
            source: fill.write({
              reads: [...PROPERTY, feature_3_image],
              brief: "The name on the third of the slide's three feature cards, glanced at under its photo: the amenity or finish that photo shows, as a label of one or two words in Title Case. Answer with the bare value alone, never a sentence.",
            }),
          }),
          blurb: text.short({
            label: "Feature 3 blurb",
            cap: 25,
            source: fill.write({
              reads: [...PROPERTY, feature_3_image],
              brief: "The words under the name on the third feature card, glanced at beside it: what sets this amenity apart at this property, as a phrase of two or three words in sentence case. Answer with the bare value alone, never a sentence.",
            }),
          }),
        },
      }),
      perks: list({
        label: "Amenity rows",
        min: 0,
        max: 4,
        source: fill.write({
          reads: PROPERTY,
          brief: "The rows under the three feature cards, read by someone scanning what comes with the property: real amenities the cards do not show, each a short statement in sentence case with no trailing punctuation.",
        }),
        item: text.short({ cap: 67 }),
      }),
      brand: text.short({ label: "Brand line", cap: 51, source: agent.org_name }),
    },
  },
  ({ slot, nav }) => {
    const featureCards = [slot.feature_1, slot.feature_2, slot.feature_3];
    return (
      <Section id={nav.selfAnchor} className="bg-ground text-ink flex-1 flex flex-col min-h-0">
        <SlideHeader name={slot.name} city={slot.city} />
        <div className="flex min-h-0 flex-1 flex-col px-gutter pt-[52px]">
          <Slot.Text slot={slot.title} as="h2" className="text-title font-medium leading-[1.08] tracking-[-1.6px]" />
          <div className="mt-[42px] grid grid-cols-3 gap-[14px]">
            {featureCards.map((feature, index) => (
              <Slot.Object key={index} slot={feature} as="div">
                <div className="relative aspect-[3/4] bg-beige-4">
                  <Slot.Image slot={feature.image} frame={false} className="absolute inset-0 h-full w-full object-cover" />
                  {/* Over the empty photo, letting a click through to its slot. */}
                  {feature.image.present ? null : <MediaPlaceholder icon={<ImageIcon className="size-[44px]" strokeWidth={1.4} />} label="Photo coming soon" className="pointer-events-none absolute inset-0 text-ink-dim" />}
                </div>
                <Slot.Text slot={feature.name} as="div" className="mt-[16px] text-[25px]" />
                <Slot.Text slot={feature.blurb} as="div" className="mt-[4px] text-[23px] text-ink-dim" />
              </Slot.Object>
            ))}
          </div>
          <Slot.List slot={slot.perks} as="ul" className="mt-auto flex flex-col gap-[11px] pb-[8px] pt-[30px]">
            {slot.perks.value.map((perk, index) => (
              <li key={index} className="flex items-center gap-[18px] bg-beige-5 px-[28px] py-[22px] text-base">
                <Check className="size-[26px] opacity-90" strokeWidth={1.5} aria-hidden />
                <span>{perk}</span>
              </li>
            ))}
          </Slot.List>
        </div>
        <SlideFooter label="Amenities" brand={slot.brand} />
      </Section>
    );
  },
);
