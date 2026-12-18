import { bindItems, compute, type CropConfig, facts, fill, image, list, object, Section, section, Slot, text } from "@homepages/concrete";

import DropEmptyPages from "../../components/DropEmptyPages.island";
import { MediaPlaceholder } from "../../components/MediaPlaceholder";
import { PhotosGlyph } from "../../components/PhotosGlyph";
import { PAGE } from "../../lib/page";
import { PROPERTY } from "../../lib/reads";
import { localityLine } from "./lib/locality";

// The cover: a panel and a photo. An ink panel on the left holds the brokerage's white mark,
// the deal in a box, the property in capitals, its locality, what is offered on one line and
// the headline; at the foot, the key figures over hairlines. It never prints a price or an
// availability date. The building fills the rest of the page, edge to edge (no bleed: on an
// office printer the paper's own margin frames it).
//
// The panel is 412 wide, its content inside the 48 safe area: x 48..380, y 48..768.

const PHOTO_CROP = { mode: "locked", aspect: 644 / 816, aspectLabel: "Cover" } as const satisfies CropConfig;

// The first contact, whose brokerage mark the panel prints: a rule, not a slot.
const contact = compute({ reads: [facts.contacts] }, (contacts) => contacts[0] ?? null);

export const Cover = section(
  {
    key: "cover",
    label: "Cover",
    required: true,
    slots: {
      logo: image({ label: "Brokerage logo", source: contact.logo_light, crop: { mode: "free" } }),
      photo: image({
        label: "Cover photo",
        crop: PHOTO_CROP,
        from: facts.property_media,
        source: fill.pick({
          brief: "The building's strongest exterior shot for the cover of its offering memorandum: the whole facade, well lit, the street level readable. Prefer a straight daytime shot over a detail or an interior.",
          reads: [facts.uploads],
        }),
      }),
      cover: object({
        label: compute(() => "Cover"),
        fields: {
          kicker: text.short({
            label: "Kicker",
            cap: 48,
            source: compute({ reads: [facts.listing_intent] }, (intent) =>
              intent === "for_rent" ? "For lease" : "For sale",
            ),
          }),
          name: text.short({
            label: "Property name",
            cap: 40,
            source: fill.write({
              reads: PROPERTY,
              brief: "The property's own name as its materials give it, else its street address (\"318 West Sixth Street\").",
            }),
          }),
          locality: text.short({
            label: "City, state and ZIP",
            cap: 40,
            source: compute({ reads: [facts.address] }, (address) => localityLine(address)),
          }),
          offer: text.short({
            label: "What is offered",
            cap: 72,
            source: fill.write({
              reads: PROPERTY,
              brief:
                "What is offered, on one line: the count or the size, the condition, the use and the deal (\"3 turnkey office spaces for lease\", \"1,256 SF turnkey street-level fitness studio for lease\", \"Fully leased 870 RSF office/retail unit for sale\"). Several spaces: their count; one space: its size. Never a price and never a date.",
            }),
          }),
          headline: text.medium({
            label: "Headline",
            cap: 90,
            source: fill.write({
              reads: PROPERTY,
              brief:
                "The listing's first selling point, in one short line (\"Flexibility to accommodate a wide range of spatial needs\", \"On one of downtown's busiest retail streets\", \"NNN investment opportunity\"). Only a claim the owner made or the documents back. Never a price and never a date.",
            }),
          }),
        },
      }),
      // Design-stage briefs: worded properly once the pages are signed off.
      figures: list({
        label: "Key figures",
        max: 5,
        source: fill.write({
          reads: PROPERTY,
          brief: "The labels of the figures read first on the cover, each one to three words, in this order: square feet; asset class; condition (on an investment sale, occupancy takes its place); suites, when there are two or more; floor, when it sells the space (street level, a whole floor, a standalone building's floors); and last, only when the first selling point fits in two or three words, highlight. At most five. Never price, never availability.",
        }),
        item: (el) => {
          const name = text.short({ label: "Label", cap: 24, source: el });
          return object({
            label: name,
            fields: {
              name,
              figure: text.short({
                label: "Figure",
                cap: 20,
                source: fill.write({
                  reads: [...PROPERTY, el],
                  brief: "The figure under this label, from the property's facts and documents only. Square feet: one space's size; with several, the smallest single space to the total of every space of that asset class (\"1,600–11,080\"). Condition: one of these labels (Turnkey, Move-in ready, White box, Shell space, Raw space). Never a price and never a date.",
                }),
              }),
            },
          });
        },
      }),
    },
  },
  ({ slot, nav }) => (
    <Section id={nav.selfAnchor} className={PAGE}>
      <DropEmptyPages />
      <div className="absolute top-0 left-412 h-816 w-644 bg-tint">
        <Slot.Image slot={slot.photo} frame={false} fit="cover" className="concrete-image-frame h-816 w-644 max-w-none" />
        {slot.photo.present ? null : (
          <MediaPlaceholder icon={<PhotosGlyph className="size-28" />} label="Cover photo" className="pointer-events-none absolute inset-0 text-mute" />
        )}
      </div>

      <div className="on-ink absolute top-0 left-0 flex h-816 w-412 flex-col bg-ink px-48 py-48">
        <Slot.Image slot={slot.logo} frame={false} fit="contain" className="h-48 w-170 max-w-none shrink-0 object-left" />
        <Slot.Object slot={slot.cover} as="div" className="mt-32 flex flex-col items-start">
          <Slot.Text slot={slot.cover.kicker} as="p" className={slot.cover.kicker.present ? "type-eyebrow flex h-27 items-center border border-white px-12 text-white!" : "hidden"} />
          <Slot.Text slot={slot.cover.name} as="h1" className="type-display mt-20 text-white" />
          <Slot.Text slot={slot.cover.locality} as="p" className="type-eyebrow mt-20" />
          <Slot.Text slot={slot.cover.offer} as="p" className={slot.cover.offer.present ? "type-body mt-16 text-white" : "hidden"} />
          <Slot.Text slot={slot.cover.headline} as="p" className={slot.cover.headline.present ? "type-lede mt-24 text-white" : "hidden"} />
        </Slot.Object>
        <Slot.List slot={slot.figures} as="dl" className="mt-auto flex flex-col border-b border-white-24 pt-16">
          {bindItems(slot.figures).map((item) => (
            <Slot.Object key={item.index} slot={item} as="div" className="flex items-baseline justify-between gap-16 border-t border-white-24 py-10">
              <Slot.Text slot={item.name} as="dt" className="type-label" />
              <Slot.Text slot={item.figure} as="dd" className="type-figure tabular" />
            </Slot.Object>
          ))}
        </Slot.List>
      </div>
    </Section>
  ),
);
