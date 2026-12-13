import "./styles.css";

import {
  compute,
  facts,
  fill,
  image,
  object,
  Section,
  section,
  text,
} from "@homepages/concrete";
import { PROPERTY } from "@/fill-reads";

import { AvailableUnits } from "@/sections/available-units/section";
import HeroMotion from "./HeroMotion.island";
import { summarizeUnits, type SummarizedUnit } from "./lib/unit-summary";

// Each stat reads only the units column it prints (a whole-table read would count every
// member as used); the summary takes rows, so a column becomes rows with the rest empty.
const EMPTY_UNIT: SummarizedUnit = { beds: null, baths: null, price: null, sqft: null };
const asUnits = <K extends keyof SummarizedUnit>(member: K, column: readonly SummarizedUnit[K][]): SummarizedUnit[] =>
  column.map((value) => ({ ...EMPTY_UNIT, [member]: value }));

// The page opener: the headline over the property's own hero shot, with the unit
// highlights and the address on the rail beneath it.
//
// The editor's one sidebar card here is the `highlights` object, drawn in
// HeroMotion — residences, beds, baths, starting price and square feet, summarized across
// the units.
// The slots are declared in the order the editor lists them, which follows the page:
// headline, units button, highlights, address, then the hero image.
export const Hero = section(
  {
    key: "hero",
    label: "Hero",
    required: true,
    slots: {
      headline: text.medium({
        label: "Headline",
        cap: 90,
        source: fill.write({
          reads: PROPERTY,
          brief: "The headline a visitor reads first on the property's website: the property's character, the one thing a buyer would remember it for, in a line with no address, price or count in it.",
        }),
      }),
      // A slot, not chrome, because the words change between properties: a one-unit
      // property has no "available units", and its one card is its floor plans. Shown,
      // so a user can rewrite them. It counts available-units' rows, not the property's
      // units, so a unit removed there rewords it.
      units_cta: text.short({
        label: "Units button",
        cap: 40,
        source: compute({ reads: [AvailableUnits.slots.units] }, (rows) => ((rows ?? []).length === 1 ? "View floor plans" : "View available units")),
      }),
      // The stats row summarizes the whole building rather than echoing one unit: the
      // residence count, the bedroom, bathroom and size ranges and the starting price. The
      // residence count is the row count, so it reads the beds column for its length. All
      // stats read the property's units, not available-units' list: the ranges and price
      // are the building's figures, so the count covers what they cover. The square feet
      // draw only to fill a third tile (`./lib/highlight-tiles`). Each cap is the most the
      // desktop bar holds with all five at it, at 1024, past which the price spills its pill;
      // below `lg` a tile shortens its label or truncates by design, and a real
      // "12 Residences" already truncates on a phone.
      highlights: object({
        label: compute(() => "Highlights"),
        fields: {
          residences: text.short({
            label: "Residences",
            cap: 22,
            source: compute({ reads: [facts.units.beds] }, (beds) => summarizeUnits(asUnits("beds", beds)).residences),
          }),
          beds: text.short({
            label: "Bedrooms",
            cap: 22,
            source: compute({ reads: [facts.units.beds] }, (beds) => summarizeUnits(asUnits("beds", beds)).beds),
          }),
          baths: text.short({
            label: "Bathrooms",
            cap: 22,
            source: compute({ reads: [facts.units.baths] }, (baths) => summarizeUnits(asUnits("baths", baths)).baths),
          }),
          sqft: text.short({
            label: "Square feet",
            cap: 22,
            source: compute({ reads: [facts.units.sqft] }, (sqft) => summarizeUnits(asUnits("sqft", sqft)).sqft),
          }),
          price: text.short({
            label: "Starting price",
            cap: 22,
            source: compute({ reads: [facts.units.price] }, (prices) => summarizeUnits(asUnits("price", prices)).price),
          }),
        },
      }),
      // One line that truncates: its cap is the most the line holds at 360.
      address_line: text.short({
        label: "Address line",
        cap: 41,
        required: true,
        source: compute({
          reads: [facts.address.street, facts.address.city, facts.address.state],
          requires: [facts.address.street, facts.address.city, facts.address.state],
        }, (streetFact, cityFact, stateFact) => {
          const street = streetFact?.trim() ?? "";
          const city = cityFact?.trim() ?? "";
          const state = stateFact?.trim() ?? "";
          const locality = [city, state].filter(Boolean).join(", ");
          if (street && locality) return `${street} · ${locality}`;
          return street || locality || null;
        }),
      }),
      // The gallery's pick reads this photo (`Hero.slots.hero_image`) to leave it out.
      hero_image: image({
        label: "Hero image",
        // The frame is full width and ~46–49rem tall from `lg` (about 1.35:1 to 1.9:1), and
        // 358:445 below it.
        crop: { mode: "locked", aspect: 16 / 9, aspectLabel: "16:9", mobile: { aspect: 4 / 5, breakpoint: 1024 } },
        from: facts.property_media,
        source: fill.pick({
          brief: "The most visually striking interior that shows the home's character — bright living space preferred; otherwise the strongest exterior. Wide, well-lit, the architecture clearly the subject.",
        }),
      }),
    },
  },
  ({ slot, nav }) => (
    <Section id={nav.selfAnchor} className="bg-background text-ink">
      <div className="flex w-full flex-col gap-8 px-3 pb-12 pt-8 bp390:px-4 md:max-lg:px-5 lg:px-4 lg:pb-0 lg:pt-12 bp1440:!px-5 bp1440:!pt-16">
        <HeroMotion bindings={slot} unitsHref={nav.anchors["available-units"]} />
      </div>
    </Section>
  ),
);
