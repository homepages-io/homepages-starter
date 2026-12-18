import "./styles.css";

import { address, compute, email, facts, fill, image, list, object, phone, Section, section, text, url } from "@homepages/concrete";
import { PROPERTY } from "@/fill-reads";

import FooterMotion from "./FooterMotion.island";

// The primary contact: the first of `facts.contacts`, so the page follows the user's
// order in Details. The header and each section showing the agent state this same rule.
const agent = compute({ reads: [facts.contacts] }, (contacts) => contacts[0] ?? null);

// The closing band: the lead form, the office's contact details, the listing
// representation and the social profiles.
//
// Its four editor cards are the objects `heading` (the title and its muted second line,
// one lockup like the header's property identity), `contact_details`,
// `listing_representation` and `social_profiles`.
export const Footer = section(
  {
    key: "footer",
    label: "Footer",
    required: true,
    slots: {
      heading: object({
        label: compute(() => "Heading"),
        fields: {
          section_title: text.medium({
            label: "Section title",
            cap: 60,
            source: compute(() => "Still have questions?"),
          }),
          subtitle: text.short({
            label: "Subtitle",
            cap: 40,
            source: compute(() => "Get in touch"),
          }),
        },
      }),
      // The property's units the lead form offers, each named where the unit lives.
      // Hidden: the unit picker always mirrors the property's units, so the editor
      // hides it rather than offering a list nobody should curate by hand.
      unit_options: list({
        label: "Units of interest",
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
      contact_details: object({
        label: compute(() => "Contact details"),
        fields: {
          contact_phone: phone({ label: "Contact phone", source: agent.phone }),
          contact_email: email({ label: "Contact email", source: agent.email }),
          contact_address: address({ label: "Office address", source: agent.address }),
        },
      }),
      listing_representation: object({
        label: compute(() => "Listing representation"),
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
          brokerage_logo: image({
            label: "Brokerage logo",
            source: agent.logo_dark,
          }),
        },
      }),
      property_address: address({
        label: "Property address",
        required: true,
        source: compute({ reads: [facts.address], requires: [facts.address] }, (home) => home),
      }),
      social_profiles: object({
        label: compute(() => "Social profiles"),
        fields: {
          instagram_url: url({
            label: "Instagram",
            source: agent.instagram,
          }),
          facebook_url: url({
            label: "Facebook",
            source: agent.facebook,
          }),
          linkedin_url: url({
            label: "LinkedIn",
            source: agent.linkedin,
          }),
          pinterest_url: url({
            label: "Pinterest",
            source: compute(() => null),
          }),
        },
      }),
    },
  },
  ({ slot, nav }) => (
    <Section as="footer" id={nav.selfAnchor} className="overflow-x-clip bg-ink text-background">
      <FooterMotion
        bindings={slot}
        privacyPolicyHref={nav.pages.find((page) => page.id === "privacy-policy")?.href}
        sectionId={nav.selfAnchor}
      />
    </Section>
  ),
);
