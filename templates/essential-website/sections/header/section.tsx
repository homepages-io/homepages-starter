import "./styles.css";

import { compute, email, facts, image, list, object, Section, section, text } from "@homepages/concrete";

import ContactFlow from "./ContactFlow.island";

// The primary contact: the first of `facts.contacts`, so the page follows the user's
// order in Details, where the order is chosen. The footer, available-units and
// favorite-places state this same rule.
const agent = compute({ reads: [facts.contacts] }, (contacts) => contacts[0] ?? null);

// The sticky top bar and the contact dialog it opens. Its editor cards are the objects
// `property_identity` (the bar's street-and-city lockup) and `listing_agent` (the card above
// each of the dialog's forms).
export const Header = section(
  {
    key: "header",
    label: "Header",
    required: true,
    slots: {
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
        // The list follows its source, so the item states the table its element is one of.
        item: (el) =>
          object({
            label: compute({ reads: [el] }, (unit) => unit?.label || null),
            from: facts.units,
            source: el,
            fields: (unit) => ({ name: text.short({ label: "Unit name", cap: 80, hidden: true, source: unit.label }) }),
          }),
      }),
    },
  },
  ({ slot, nav }) => (
    <Section id={nav.selfAnchor} className="sticky top-0 z-40 bg-background text-ink">
      <ContactFlow bindings={slot} />
    </Section>
  ),
);
