import "./styles.css";

import { compute, email, facts, image, list, object, row, Section, section, text } from "@homepages/concrete";

import ContactFlow from "./ContactFlow.island";

// The primary contact: whatever row sits first in `facts.contacts`, so the page
// follows the user's order in Details. Hidden: the order is chosen in Details, and the
// footer, available-units and favorite-places mirror this row as `Header.slots.agent`.
const agent = row({
  label: "Agent",
  from: facts.contacts,
  hidden: true,
  source: compute({ reads: [facts.contacts] }, (contacts) => contacts[0] ?? null),
});

// The sticky top bar and the contact dialog it opens. Its editor cards are the objects
// `property_identity` (the bar's street-and-city lockup) and `listing_agent` (the card above
// each of the dialog's forms).
export const Header = section(
  {
    key: "header",
    label: "Header",
    required: true,
    slots: {
      agent,
      property_identity: object({
        label: compute(() => "Property identity"),
        fields: {
          property_street: text.short({
            label: "Property street",
            required: true,
            source: facts.address.street,
          }),
          property_city: text.short({
            label: "Property city",
            cap: 40,
            required: true,
            source: facts.address.city,
          }),
        },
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
      // The property's units the visit form offers, each named where the unit lives.
      // Hidden: the unit picker always mirrors the property's units, so the editor
      // hides it rather than offering a list nobody should curate by hand.
      unit_options: list({
        label: "Units available for visits",
        hidden: true,
        min: 0,
        source: compute({ reads: [facts.units] }, (units) => units),
        item: (el) => {
          const unit = row({ label: "Unit", from: facts.units, source: el });
          const name = text.short({ label: "Unit name", cap: 80, hidden: true, source: unit.label });
          return object({ label: name, fields: { unit, name } });
        },
      }),
    },
  },
  ({ slot, nav }) => (
    <Section id={nav.selfAnchor} className="sticky top-0 z-40 bg-background text-ink">
      <ContactFlow bindings={slot} />
    </Section>
  ),
);
