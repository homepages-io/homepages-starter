// The residence slide, on the tinted ground: the unit's title and price, three stat
// cards, the floor plan in a white well, and the ink and dim description pair. An empty
// floor-plan slot hides the slide rather than opening the well on nothing. Both halves'
// caps are the most the slide holds, both at their caps at once, until the plan's well is
// down to half its height; their own lengths are their briefs'. The unit's label, its
// price and the three figures take the most their line or card holds.
import { compute, facts, fill, image, object, row, Section, section, select, Slot, text } from "@homepages/concrete";
// Per-icon module, not the `lucide-react` barrel: see ../../lucide-icons.d.ts.
import LayoutPanelLeft from "lucide-react/dist/esm/icons/layout-panel-left.mjs";

import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { SlideFooter } from "@/components/SlideFooter";
import { SlideHeader } from "@/components/SlideHeader";
import { PROPERTY } from "@/fill-reads";
import { formatPrice } from "@/lib/format";
import { bandCity, bandName } from "@/lib/wordmark";
import { StatCard } from "./components/StatCard";

// The primary contact, the first row in the user's order in Details. Hidden: a top-level
// row draws no marker to choose another with.
const agent = row({
  label: "Agent",
  hidden: true,
  from: facts.contacts,
  source: compute({ reads: [facts.contacts] }, (contacts) => contacts[0] ?? null),
});

// The first unit, in the same order and hidden for the same reason.
const unit = row({
  label: "Unit",
  hidden: true,
  required: true,
  from: facts.units,
  source: compute({ reads: [facts.units], requires: [facts.units] }, (units) => units[0] ?? null),
});

const floor_plan = image({
  label: "Floor plan",
  crop: { mode: "free" },
  from: facts.floor_plans,
  source: fill.pick({ brief: "The primary unit's main floor plan — the cleanest full-unit drawing." }),
});

export const Unit = section(
  {
    key: "unit",
    label: "The Residence",
    required: true,
    display: {
      // `visible` leads the cases so a failed compute leaves the slide shown.
      visibility: select({
        from: ["visible", "hidden"],
        source: compute({ reads: [floor_plan] }, (plan) => (plan ? "visible" : "hidden")),
      }),
    },
    slots: {
      agent,
      unit,
      name: text.short({ label: "Property name", required: true, cap: 35, source: compute({ reads: [facts.address], requires: [facts.address.street] }, bandName) }),
      city: text.short({ label: "City", required: true, cap: 22, source: compute({ reads: [facts.address.city], requires: [facts.address.city] }, bandCity) }),
      // An unlabelled unit reads null, and the render heads it "The Residence".
      unit_label: text.short({ label: "Unit", cap: 22, source: unit.label }),
      price: text.short({ label: "Price", required: true, cap: 12, source: unit.price }),
      beds: text.short({ label: "Beds", required: true, cap: 5, source: unit.beds }),
      baths: text.short({ label: "Baths", required: true, cap: 5, source: unit.baths }),
      sqft: text.short({ label: "Sqft", required: true, cap: 12, source: unit.sqft }),
      floor_plan,
      // Both halves describe the plan itself, so both read the floor plans.
      description_block: object({
        label: compute(() => "Description"),
        fields: {
          description: text.medium({
            label: "Plan description (lead)",
            cap: 378,
            source: fill.write({
              reads: [...PROPERTY, facts.floor_plans],
              brief: "The opening of the description under the floor plan on the residence slide, read by someone working out how the home lives: the layout, from its strongest planning facts, in one sentence of about twenty words. The slide prints the beds, baths, size and price.",
            }),
          }),
          description_more: text.medium({
            label: "Plan description (continuation)",
            cap: 432,
            source: fill.write({
              reads: [...PROPERTY, facts.floor_plans],
              brief: "The sentence that closes the description under the floor plan, carrying on from the one on its layout: the home's light, its orientation or where a room sits, in about twenty words.",
            }),
          }),
        },
      }),
      brand: text.short({ label: "Brand line", cap: 51, source: agent.org_name }),
    },
  },
  ({ slot, nav }) => (
    <Section id={nav.selfAnchor} className="bg-beige-5 text-ink flex-1 flex flex-col min-h-0">
      <SlideHeader name={slot.name} city={slot.city} className="bg-ground" />
      <div className="flex flex-1 min-h-0 flex-col px-gutter pt-[48px]">
        <div className="flex items-end justify-between gap-[20px]">
          <h2 className="text-title font-medium leading-[1.08] tracking-[-1.6px]">
            <Slot.Text slot={slot.unit_label} as="span" />
            {slot.unit_label.present ? null : "The Residence"}
          </h2>
          <Slot.Text slot={slot.price} as="div" format={formatPrice} className="text-stat font-medium tracking-[-1px]" />
        </div>
        <div className="my-[28px] h-px bg-ink-hairline" />
        <div className="grid grid-cols-3 gap-[12px]">
          <StatCard value={<Slot.Text slot={slot.beds} as="span" />} label="Bedrooms" />
          <StatCard value={<Slot.Text slot={slot.baths} as="span" />} label="Bathrooms" />
          <StatCard value={<Slot.Text slot={slot.sqft} as="span" />} unit="sqft" label="Size" />
        </div>
        <div className="relative mt-[24px] flex min-h-0 flex-1 items-center justify-center bg-ground px-[40px] py-[34px]">
          {/* Empty, the plan's placeholder takes the whole well, so a click anywhere in
              it selects the slot, under words that pass the pointer through. */}
          <Slot.Image
            slot={slot.floor_plan}
            frame={false}
            className={slot.floor_plan.present ? "max-h-full max-w-[85%] object-contain" : "absolute inset-0 h-full w-full"}
          />
          {slot.floor_plan.present ? null : <MediaPlaceholder icon={<LayoutPanelLeft className="size-[44px]" strokeWidth={1.4} />} label="Floor plan coming soon" className="pointer-events-none absolute inset-0 text-ink-dim" />}
        </div>
        <Slot.Object slot={slot.description_block} as="p" className="pt-[26px] text-body leading-[1.42]">
          <Slot.Text slot={slot.description_block.description} as="span" />{" "}
          <Slot.Text slot={slot.description_block.description_more} as="span" className="text-ink-dim" />
        </Slot.Object>
      </div>
      <SlideFooter label="Residences" brand={slot.brand} />
    </Section>
  ),
);
