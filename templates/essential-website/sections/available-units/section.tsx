import "./styles.css";

import {
  compute,
  email,
  facts,
  fill,
  image,
  list,
  number,
  object,
  row,
  Section,
  section,
  text,
} from "@homepages/concrete";
import { PROPERTY } from "@/fill-reads";

import { Header } from "@/sections/header/section";
import UnitBrowser from "./UnitBrowser.island";

// The header's agent, mirrored: the page shows one primary contact.
const agent = row({ label: "Agent", from: facts.contacts, source: Header.slots.agent, hidden: true });

// Hoisted, so the section title can count it.
const units = list({
  source: facts.units,
  label: "Available units",
  required: true,
  item: (el) => {
    // The property unit this card stands for: its stats are that unit's facts. The name
    // below is the card's own text, so the two fields carry different labels.
    const unit = row({ label: "Linked unit", from: facts.units, source: el });
    const RESIDENCE = [
      ...PROPERTY,
      unit.label,
      unit.beds,
      unit.baths,
      unit.sqft,
      unit.price,
      unit.floor_plans,
    ];
    const unit_label = text.medium({
      label: "Unit name",
      cap: 80,
      source: unit.label,
    });
    return object({
      label: unit_label,
      fields: {
        unit,
        unit_label,
        beds: number({
          label: "Bedrooms",
          required: true,
          source: unit.beds,
        }),
        baths: number({
          label: "Bathrooms",
          decimals: true,
          required: true,
          source: unit.baths,
        }),
        sqft: number({
          label: "Square feet",
          required: true,
          source: unit.sqft,
        }),
        price: text.short({
          label: "Price",
          cap: 24,
          required: true,
          source: unit.price,
        }),
        floor_plans: list({
          label: "Floor plans",
          source: unit.floor_plans,
          item: (entry) => {
            const plan = row({ label: "Plan", from: unit.floor_plans, source: entry, hidden: true });
            return object({
              fields: {
                plan,
                image: image({ label: "Floor plan", source: plan.image }),
                floor: text.short({ label: "Floor", source: plan.floor }),
              },
            });
          },
        }),
        // The two decisions below describe one residence, so each reads RESIDENCE.
        // Clamped to three lines behind a Read more (components/UnitDescription.tsx), about
        // 280 characters at the open card's widest column; its cap is about three folds.
        description: text.long({
          label: "Description",
          cap: 850,
          source: fill.write({
            reads: RESIDENCE,
            brief: "This residence's description in its open card, read by someone comparing the units: how the layout lives, what is distinctive about it, and where it sits in the building, in about seventy words that tell this residence from the others. The row prints its beds, baths, size and price.",
          }),
        }),
        features: list({
          label: "Features",
          max: 8,
          source: fill.write({
            reads: RESIDENCE,
            brief: "The features of this residence, read by someone comparing the units: what this one has beyond the beds, baths, size and price the row prints, each a short noun phrase a resident would recognize, with no trailing punctuation. As many as the facts give, and fewer where they give few.",
          }),
          // One line in the card's narrowest column, about 300px or 45 characters.
          item: text.short({ cap: 40 }),
        }),
      },
    });
  },
});

// Available units: one expandable card per residence, filtered and paged, with its floor
// plans and the listing agent's card beneath the open one. The units are the property's
// unit rows, so the stats are facts; `listing_agent` is declared first so its editor card
// sits above the list. A unit's fields are declared in the order the card shows them
// (summary specs, floor plans, description, features), which is the editor's order.
export const AvailableUnits = section(
  {
    key: "available-units",
    label: "Available units",
    slots: {
      agent,
      // A one-unit property has no "available residences": its one card is its floor
      // plans. It counts this section's rows, so a residence removed here rewords it.
      section_title: text.medium({
        label: "Section title",
        cap: 90,
        source: compute({ reads: [units] }, (rows) => ((rows ?? []).length === 1 ? "Floor plans" : "Available residences")),
      }),
      listing_agent: object({
        label: compute(() => "Listing agent"),
        fields: {
          agent_headshot: image({
            label: "Listing agent headshot",
            source: agent.headshot,
          }),
          agent_name: text.short({
            label: "Listing agent name",
            cap: 80,
            source: agent.name,
          }),
          agent_title: text.short({
            label: "Listing agent title",
            cap: 80,
            source: agent.title,
          }),
          agent_email: email({ label: "Listing agent email", source: agent.email }),
        },
      }),
      units,
    },
  },
  ({ slot, nav }) => (
    <Section id={nav.selfAnchor} className="scroll-mt-17 bg-surface text-ink bp390:scroll-mt-17.5 bp1440:scroll-mt-20">
      <UnitBrowser bindings={slot} footerHref={nav.anchors.footer} />
    </Section>
  ),
);
