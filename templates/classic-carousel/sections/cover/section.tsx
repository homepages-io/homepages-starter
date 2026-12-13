// The opening slide: the address eyebrow, the display headline, a spec rail, then the
// hero photo bleeding to the bottom edge. One unit or several picks the rail's cells
// (the unit's own figures, or building-wide ranges), a hidden variant over the facts:
// a `single` picked over a building would print its first unit's beds, baths and price
// as the whole property's. The units move the case: one added or removed in Details
// re-derives it, and no case gates them.
// Every text's cap is the most the slide holds before something breaks, every text at its
// cap at once: the headline runs until the hero photo is down to half its height, a line
// of the eyebrow or the rail at the most it holds, each cell's figure and word on one line
// with every other cell's. The unit's beds, baths and price print on the residence slide
// too, so they take the lower of the two slides' caps.
import { compute, facts, fill, image, row, Section, section, select, Slot, text } from "@homepages/concrete";
// Per-icon modules, not the `lucide-react` barrel: see ../../lucide-icons.d.ts.
import Bath from "lucide-react/dist/esm/icons/bath.mjs";
import BedDouble from "lucide-react/dist/esm/icons/bed-double.mjs";
import Building2 from "lucide-react/dist/esm/icons/building-2.mjs";
import DollarSign from "lucide-react/dist/esm/icons/dollar-sign.mjs";
import ImageIcon from "lucide-react/dist/esm/icons/image.mjs";
import MapPin from "lucide-react/dist/esm/icons/map-pin.mjs";

import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { SlideHeader } from "@/components/SlideHeader";
import { PROPERTY } from "@/fill-reads";
import { addressLine } from "@/lib/address-line";
import { formatPrice } from "@/lib/format";
import { bandCity, bandName } from "@/lib/wordmark";
import { RailCell } from "./components/RailCell";
import { priceFrom, rangeOf } from "./lib/unit-figures";

// Counted over the beds column: a column holds one entry per unit row, and beds is a
// member this section already reads. The property's units, not a slot: no slide holds a
// units list, and the figures either case prints are the property's units'.
const unitMode = (beds: readonly (number | null)[]): "single" | "multi" => (beds.length > 1 ? "multi" : "single");

// The first unit, in the user's order in Details; its members write back through the row.
// Hidden: which unit this is follows that order, and a top-level row draws no marker to
// choose it with.
const unit = row({
  label: "Unit",
  hidden: true,
  required: true,
  from: facts.units,
  source: compute({ reads: [facts.units], requires: [facts.units] }, (units) => units[0] ?? null),
});

export const Cover = section(
  {
    key: "cover",
    label: "Cover",
    required: true,
    display: {
      variant: select({ from: ["single", "multi"], source: compute({ reads: [facts.units.beds] }, unitMode), hidden: true }),
    },
    slots: {
      unit,
      name: text.short({ label: "Property name", required: true, cap: 35, source: compute({ reads: [facts.address], requires: [facts.address.street] }, bandName) }),
      city: text.short({ label: "City", required: true, cap: 22, source: compute({ reads: [facts.address.city], requires: [facts.address.city] }, bandCity) }),
      address_line: text.short({
        label: "Address line",
        required: true,
        cap: 56,
        source: compute(
          {
            reads: [facts.address.street, facts.address.city, facts.address.state],
            requires: [facts.address.street, facts.address.city, facts.address.state],
          },
          (street, city, state) => addressLine(street, city, state, " · "),
        ),
      }),
      headline: text.medium({
        label: "Headline",
        cap: 169,
        source: fill.write({
          reads: PROPERTY,
          brief: "The line on the first slide of the property's Instagram carousel, read by someone deciding whether to swipe on: what the home is and the place it stands in, in one line of about twelve words with no final period and no street number, price or count of beds or baths.",
        }),
      }),
      beds: text.short({ label: "Beds", when: "single", required: true, cap: 5, source: unit.beds }),
      baths: text.short({ label: "Baths", when: "single", required: true, cap: 5, source: unit.baths }),
      price: text.short({ label: "Price", when: "single", required: true, cap: 12, source: unit.price }),
      // The property's units, like the variant: no slide holds a units list, and the
      // ranges beside it are the building's figures.
      units_count: text.short({
        label: "Units",
        when: "multi",
        cap: 6,
        source: compute({ reads: [facts.units.beds] }, (beds) => (beds.length > 0 ? String(beds.length) : null)),
      }),
      beds_range: text.short({
        label: "Beds (range)",
        cap: 6,
        when: "multi",
        required: true,
        source: compute({ reads: [facts.units.beds], requires: [facts.units.beds] }, rangeOf),
      }),
      baths_range: text.short({
        label: "Baths (range)",
        cap: 6,
        when: "multi",
        required: true,
        source: compute({ reads: [facts.units.baths], requires: [facts.units.baths] }, rangeOf),
      }),
      price_from: text.short({
        label: "Starting price",
        cap: 6,
        when: "multi",
        required: true,
        source: compute({ reads: [facts.units.price], requires: [facts.units.price] }, priceFrom),
      }),
      hero_image: image({
        label: "Hero image",
        crop: { mode: "free" },
        from: facts.property_media,
        source: fill.pick({
          brief: "The most striking exterior shot of the property — wide, well-lit, the building clearly the subject. Prefer a curb-appeal or twilight shot over an interior or a detail.",
        }),
      }),
    },
  },
  ({ slot, nav, variant }) => (
    <Section id={nav.selfAnchor} className="bg-ground text-ink flex-1 flex flex-col min-h-0">
      <SlideHeader name={slot.name} city={slot.city} />
      <div className="px-gutter pt-[60px]">
        <div className="mb-[30px] flex items-center gap-[12px] text-eyebrow font-medium uppercase tracking-[2.2px] text-ink-dim">
          <MapPin className="size-[24px]" strokeWidth={1.6} aria-hidden />
          <Slot.Text slot={slot.address_line} as="span" />
        </div>
        <Slot.Text slot={slot.headline} as="h2" className="text-display font-medium leading-[1.04] tracking-[-2.4px]" />
      </div>
      {variant === "single" ? (
        <div className="mt-[50px] flex items-center gap-[64px] bg-beige-5 px-gutter py-[30px] text-body">
          <RailCell icon={<BedDouble className="size-[38px]" strokeWidth={1.4} aria-hidden />}>
            <Slot.Text slot={slot.beds} as="span" /> Bedrooms
          </RailCell>
          <RailCell icon={<Bath className="size-[38px]" strokeWidth={1.4} aria-hidden />}>
            <Slot.Text slot={slot.baths} as="span" /> Bathrooms
          </RailCell>
          <RailCell icon={<DollarSign className="size-[38px]" strokeWidth={1.4} aria-hidden />}>
            <Slot.Text slot={slot.price} as="span" format={formatPrice} />
          </RailCell>
        </div>
      ) : (
        <div className="mt-[50px] flex items-center gap-[60px] bg-beige-5 px-gutter py-[30px] text-[25px]">
          <RailCell icon={<Building2 className="size-[38px]" strokeWidth={1.4} aria-hidden />}>
            <Slot.Text slot={slot.units_count} as="span" /> Units
          </RailCell>
          <RailCell icon={<BedDouble className="size-[38px]" strokeWidth={1.4} aria-hidden />}>
            <Slot.Text slot={slot.beds_range} as="span" /> Beds
          </RailCell>
          <RailCell icon={<Bath className="size-[38px]" strokeWidth={1.4} aria-hidden />}>
            <Slot.Text slot={slot.baths_range} as="span" /> Baths
          </RailCell>
          <RailCell icon={<DollarSign className="size-[38px]" strokeWidth={1.4} aria-hidden />}>
            <Slot.Text slot={slot.price_from} as="span" />
          </RailCell>
        </div>
      )}
      {/* The photo takes the frame's remaining height. Empty, the placeholder sits over
          it and lets a click through to the slot. */}
      <div className="relative flex-1 min-h-0 bg-beige-4">
        <Slot.Image slot={slot.hero_image} frame={false} className="absolute inset-0 h-full w-full object-cover" />
        {slot.hero_image.present ? null : <MediaPlaceholder icon={<ImageIcon className="size-[44px]" strokeWidth={1.4} />} label="Photo coming soon" className="pointer-events-none absolute inset-0 text-ink-dim" />}
      </div>
    </Section>
  ),
);
