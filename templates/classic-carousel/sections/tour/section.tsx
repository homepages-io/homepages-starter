// The dark invitation slide: an immersive photo full-bleed under a scrim, a "step inside"
// line and the agent's site in a URL bar. No website to point at hides the slide, since
// the URL is its whole call to action. The headline's cap is the most the slide holds
// between the header and the footer; its own length is its brief's.
import { compute, facts, fill, image, row, Section, section, select, Slot, text } from "@homepages/concrete";

import { SlideFooter } from "@/components/SlideFooter";
import { SlideHeader } from "@/components/SlideHeader";
import { PROPERTY } from "@/fill-reads";
import { displayUrl } from "@/lib/format";
import { bandCity, bandName } from "@/lib/wordmark";

// The primary contact, the first row in the user's order in Details. Hidden: a top-level
// row draws no marker to choose another with.
const agent = row({
  label: "Agent",
  hidden: true,
  from: facts.contacts,
  source: compute({ reads: [facts.contacts] }, (contacts) => contacts[0] ?? null),
});

// The agent's own site: the property has no site fact of its own.
const site_url = text.short({ label: "Website", cap: 57, source: agent.website });

export const Tour = section(
  {
    key: "tour",
    label: "3D Tour",
    required: true,
    display: {
      // The printed URL, so a website the user clears hides the slide.
      visibility: select({
        from: ["visible", "hidden"],
        source: compute({ reads: [site_url] }, (website) => ((website ?? "").trim() !== "" ? "visible" : "hidden")),
      }),
    },
    slots: {
      agent,
      backdrop: image({
        label: "Backdrop photo",
        crop: { mode: "locked", aspect: 1080 / 1350, aspectLabel: "4:5" },
        from: facts.property_media,
        source: fill.pick({
          brief: "The most immersive interior photo — deep perspective, natural light, a shot that reads like standing in the room. It renders full-bleed under a dark scrim.",
        }),
      }),
      name: text.short({ label: "Property name", required: true, cap: 35, source: compute({ reads: [facts.address], requires: [facts.address.street] }, bandName) }),
      city: text.short({ label: "City", required: true, cap: 22, source: compute({ reads: [facts.address.city], requires: [facts.address.city] }, bandCity) }),
      headline: text.short({
        label: "Headline",
        cap: 292,
        source: fill.write({
          reads: PROPERTY,
          brief: "The headline over the 3D tour slide's full photo: an invitation to step inside the home from wherever the reader is, as one short line of about six words said to them, with no final period.",
        }),
      }),
      site_url,
      brand: text.short({ label: "Brand line", cap: 51, source: agent.org_name }),
    },
  },
  ({ slot, nav }) => (
    <Section id={nav.selfAnchor} className="bg-ink text-ground relative flex-1 flex flex-col min-h-0">
      <div className="absolute inset-0">
        <Slot.Image slot={slot.backdrop} frame={false} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-linear-180/srgb from-scrim-hi via-scrim-mid via-45% to-scrim-lo" />
      </div>
      <SlideHeader name={slot.name} city={slot.city} tone="dark" />
      <div className="relative z-[2] flex min-h-0 flex-1 flex-col items-center justify-center gap-[34px] px-gutter">
        <Slot.Text
          slot={slot.headline}
          as="h2"
          className="text-center text-display font-medium leading-[1.04] tracking-[-2.4px] [text-wrap:balance]"
        />
        <div className="rounded-bar border border-ground-line bg-ground-tint px-[28px] py-[22px]">
          <Slot.Text slot={slot.site_url} as="span" format={displayUrl} className="text-[32px] font-medium tracking-[-0.5px]" />
        </div>
      </div>
      <SlideFooter label="3D Tour" brand={slot.brand} tone="dark" />
    </Section>
  ),
);
