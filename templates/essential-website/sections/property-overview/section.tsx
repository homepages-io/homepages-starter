import { compute, facts, fill, image, list, object, Section, section, text } from "@homepages/concrete";
import { PROPERTY } from "@/fill-reads";

import { partnerLogoContacts } from "./lib/partner-logos";
import PropertyOverviewMotion from "./PropertyOverviewMotion.island";

// The overview paragraph, the two links out of it, and the partner logo rail.
//
// `overview_copy` is the two halves of the one paragraph the design prints in two tones
// (ink, then muted), so it is one object, and the second half reads the first so it
// continues it. The opening sentence is a module constant for that read.
const descriptionDarker = text.long({
  label: "Opening sentence",
  cap: 180,
  source: fill.write({
    reads: PROPERTY,
    brief: "The opening sentence of the property overview, read by a visitor who has seen the header and decides here whether to read on: the property's character, the one thing a buyer would remember it for, in a sentence that opens the story of the place. The header prints the address, and the page's facts carry the unit count and the sale, so this sentence restates neither. The supporting details continue it in the same paragraph.",
  }),
});

export const PropertyOverview = section(
  {
    key: "property-overview",
    label: "Property Overview",
    slots: {
      overview_copy: object({
        label: compute(() => "Property overview"),
        fields: {
          description_darker: descriptionDarker,
          description_lighter: text.long({
            label: "Supporting details",
            cap: 320,
            source: fill.write({
              reads: [...PROPERTY, descriptionDarker],
              brief: "The supporting details that follow the overview's opening sentence (property-overview.overview_copy.description_darker in reads) in the same paragraph, for a visitor the opening has drawn in: the one or two interior or building details that bear the opening out, and the place the property sits in, in one or two sentences that pick up where the opening leaves off. The units section prints the beds, baths and sizes, so this says none of them.",
            }),
          }),
        },
      }),
      // The property's contacts the rail shows: one per brokerage with a dark logo
      // (./lib/partner-logos) until the user chooses which. A logo is the contact's own, so
      // editing it uploads to the contact.
      partner_logos: list({
        label: "Partner logos",
        min: 0,
        source: compute({ reads: [facts.contacts] }, (contacts) => partnerLogoContacts(contacts)),
        // The list follows its source, so the item states the table its element is one of.
        item: (el) =>
          object({
            label: compute({ reads: [el] }, (contact) => contact?.org_name || null),
            from: facts.contacts,
            source: el,
            fields: (contact) => ({
              name: text.short({ label: "Partner name", cap: 80, hidden: true, source: contact.org_name }),
              // Dark artwork belongs on this section's light background.
              logo: image({ label: "Partner logo", source: contact.logo_dark, crop: { mode: "free" } }),
            }),
          }),
      }),
    },
  },
  ({ slot, nav }) => (
    <Section id={nav.selfAnchor} className="overflow-x-clip bg-background text-ink">
      <div className="flex w-full flex-col px-3 pb-12 bp390:px-4 md:px-5 lg:px-4 lg:py-[6.25rem] bp1440:!px-5 bp1440:py-[9.375rem] bp1920:mx-auto bp1920:max-w-[95rem] bp1920:!px-0 bp1920:!py-37.5">
        <PropertyOverviewMotion
          bindings={slot}
          neighborhoodHref={nav.anchors.neighborhood}
          amenitiesHref={nav.anchors.amenities}
        />
      </div>
    </Section>
  ),
);
