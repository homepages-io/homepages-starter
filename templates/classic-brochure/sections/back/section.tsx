import { bindItems, compute, type CropConfig, email, facts, fill, image, type ItemBinding, list, object, phone, row, Section, section, Slot, text, url } from "@homepages/concrete";
import type { ReactNode } from "react";

import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { PROPERTY } from "@/fill-reads";
import { LinkArrowIcon, PersonGlyph } from "./components/icons";
import { QrCode } from "./components/QrCode";
import { linkLabel, qrDestination } from "./lib/link";

// The back cover: under "The team", a lone agent as a 200 x 250 portrait or each of
// two as 150 x 160 headshots, by how many agents the section's list holds (the same
// fields either way, so no variant), and on the foot the QR card and the disclaimer. The list's `max` keeps it to the property's first two contacts.

// One crop for both layouts: the two-agent headshot draws the same 4:5 image anchored to its top.
const PORTRAIT_CROP = { mode: "locked", aspect: 200 / 250, aspectLabel: "Portrait" } as const satisfies CropConfig;

const INFO_TITLE = "Explore the property";
const INFO_TEXT = "Scan for floor plans, current availability and pricing, and the open house schedule.";
const DISCLAIMER =
  "Floor plans, renderings, and imagery are for marketing purposes and to be used as a guide only. Dimensions are approximate; finishes, features, and specifications may vary. Pricing, availability, and design details are subject to change without notice.";

// Every text's cap is the most the back cover holds before something breaks, the bios, the
// card's text and the disclaimer at their caps together: two agents' bios run four lines of
// their 325 column, past the headshot's foot, and the card's text four lines, the most its
// box holds over the link. A one-line text's cap is the most its line holds. A bio's own
// length is its brief's, about fifteen words.
const BIO_BRIEF =
  "The line under this agent's name and title on the brochure's back cover, carrying on from them, read by a buyer or renter: the track record and strengths the agent brings, in about fifteen words, in the form \"<experience>, with <strengths> and <the market they know>.\" Every figure in it comes from the agent's own bio. With no bio it is empty.";

// The QR's fallback when the property has no site: the first contact's website. Hidden: the
// contact is chosen in the agents list, and this row only reads where that person's site is.
const lead = row({ label: "Lead contact", from: facts.contacts, hidden: true });

// Declared first: the printed link computes from it.
const link = url({ label: "QR destination", source: compute({ reads: [facts.site_url, lead.website] }, (site, agentSite) => qrDestination(site, agentSite)) });

// The render counts this list, not the property's contacts, so removing an agent here moves the layout.
const contacts = list({
  source: facts.contacts,
  label: "Agents",
  max: 2,
  item: (el) => {
    const contact = row({ label: "Agent", from: facts.contacts, source: el });
    const name = text.short({ label: "Name", source: contact.name });
    return object({
      label: name,
      fields: {
        contact,
        name,
        title: text.short({ label: "Title", source: contact.title }),
        phone: phone({ label: "Phone", source: contact.phone }),
        email: email({ label: "Email", source: contact.email }),
        portrait: image({ label: "Portrait", crop: PORTRAIT_CROP, source: contact.headshot }),
        logo: image({ label: "Team logo", crop: { mode: "free" }, source: contact.logo_light }),
        bio: text.medium({
          label: "Bio",
          cap: 200,
          source: fill.write({ reads: [...PROPERTY, contact.name, contact.title, contact.bio], brief: BIO_BRIEF }),
        }),
      },
    });
  },
});

export const Back = section(
  {
    key: "back",
    label: "Back cover",
    required: true,
    slots: {
      lead,
      contacts,
      info: object({
        label: compute(() => "Explore"),
        fields: {
          infoTitle: text.short({ label: "Info title", cap: 50, source: compute(() => INFO_TITLE) }),
          infoText: text.medium({ label: "Info text", cap: 220, source: compute(() => INFO_TEXT) }),
          link,
          linkLabel: text.short({ label: "Link label", cap: 30, source: compute({ reads: [link] }, (value) => linkLabel(value)) }),
        },
      }),
      disclaimer: text.long({ label: "Disclaimer", cap: 600, source: compute(() => DISCLAIMER) }),
    },
  },
  ({ slot, nav }) => {
    const agents = bindItems(slot.contacts);
    const lone = agents.length <= 1;
    return (
      <Section id={nav.selfAnchor} className="relative w-600 overflow-hidden bg-ink text-ground [print-color-adjust:exact]">
        <div className="absolute inset-y-bleed inset-x-0">
          <div className="absolute top-50 left-50 flex w-500 flex-col gap-25">
            <p className="text-eyebrow leading-eyebrow tracking-eyebrow text-white-soft uppercase">The team</p>
            <Slot.List slot={slot.contacts} as="div" className="flex flex-col gap-25">
              {agents.map((contact) => (
                <ContactCard key={contact.index} contact={contact} large={lone} />
              ))}
              {agents.length === 0 ? (
                <MediaPlaceholder icon={<PersonGlyph className="size-20" />} label="Agent details coming soon" className="h-250 w-500 rounded-photo bg-ground-well text-ground-soft" />
              ) : null}
            </Slot.List>
          </div>

          <div className="absolute bottom-50 left-50 flex w-500 flex-col gap-25">
            {/* The QR card: the code in its well, a rule, then the title, text and link. */}
            <Slot.Object
              slot={slot.info}
              as="div"
              className="flex items-center gap-[calc(16.66*var(--spacing))] rounded-qr border-[length:calc(0.666*var(--spacing))] border-white-rule p-[calc(16.66*var(--spacing))]"
            >
              <div className="relative size-[calc(100.05*var(--spacing))] shrink-0 overflow-hidden rounded-well bg-ground">
                {/* Placed with a transform: Blink snaps a root <svg>'s paint origin to whole
                    CSS px when it prints (`components/QrCode.tsx`). */}
                <Slot.Url slot={slot.info.link} as="div" className="size-[calc(86.71*var(--spacing))] translate-[calc(6.67*var(--spacing))]">
                  <QrCode url={slot.info.link.value} className="size-full" />
                </Slot.Url>
              </div>
              <div aria-hidden="true" className="h-[calc(100.05*var(--spacing))] w-[calc(0.834*var(--spacing))] shrink-0 bg-white-rule" />
              <div className="flex h-99 min-w-0 flex-1 flex-col justify-between">
                <div className="flex flex-col gap-10 leading-info">
                  <Slot.Text slot={slot.info.infoTitle} as="p" className="text-info tracking-info" />
                  <Slot.Text slot={slot.info.infoText} as="p" className="text-copy text-ground-soft" />
                </div>
                <div className="flex items-center gap-[calc(7.331*var(--spacing))] text-white-soft">
                  <Slot.Text slot={slot.info.linkLabel} as="p" className="text-link leading-font tracking-link whitespace-nowrap uppercase" />
                  <LinkArrowIcon className="size-[calc(9.171*var(--spacing))] shrink-0" />
                </div>
              </div>
            </Slot.Object>

            <Slot.Text slot={slot.disclaimer} as="p" className="text-justify text-fine leading-fine tracking-fine text-ground-soft" />
          </div>
        </div>
      </Section>
    );
  },
);

type Contact = ItemBinding<typeof Back.schema.slots.contacts>;

// One contact. A lone agent's 200 x 250 portrait stands beside a 274 column whose contact
// lines and team logo sit at its foot; each of two agents is the same portrait cut to 150 x 160
// from its top, beside a column that ends on the contact lines with the logo to their right.
function ContactCard({ contact, large }: { contact: Contact; large: boolean }): ReactNode {
  const lines = (
    <div className="text-copy leading-copy whitespace-nowrap text-ground-soft">
      <Slot.Phone slot={contact.phone} as="p" />
      <Slot.Email slot={contact.email} as="p" />
    </div>
  );
  const logo = (
    <div className={contact.logo.present ? "flex h-35 shrink-0 items-end" : "absolute h-0 w-0 overflow-hidden"}>
      <Slot.Image slot={contact.logo} alt="" frame={false} fit="contain" className="h-35! w-auto! max-w-120" />
    </div>
  );
  return (
    <Slot.Object slot={contact} as="article" className="flex items-start gap-25">
      <div className={`relative shrink-0 overflow-hidden rounded-photo ${large ? "h-250 w-200" : "h-160 w-150"}`}>
        <Slot.Image slot={contact.portrait} alt={contact.name.value || "Agent"} frame={false} fit="cover" className={`concrete-image-frame size-full ${large ? "" : "object-top"}`} />
        {contact.portrait.present ? null : (
          <MediaPlaceholder icon={<PersonGlyph className="size-20" />} label="Portrait coming soon" className="pointer-events-none absolute inset-0 bg-ground-well text-ground-soft" />
        )}
      </div>
      <div className={`flex min-w-0 flex-col gap-15 ${large ? "w-274 self-stretch" : "flex-1"}`}>
        <div className="flex flex-col">
          <Slot.Text slot={contact.name} as="h3" className="text-name leading-name tracking-name" />
          <Slot.Text slot={contact.title} as="p" className="text-note leading-font text-ground-soft" />
        </div>
        <Slot.Text slot={contact.bio} as="p" className="text-copy leading-copy text-ground-soft" />
        <div aria-hidden="true" className="h-[calc(1.251*var(--spacing))] shrink-0 bg-ground-rule" />
        {large ? (
          <div className="flex min-h-0 flex-1 flex-col items-start justify-between">
            {lines}
            {logo}
          </div>
        ) : (
          <div className="flex items-end justify-between gap-15">
            {lines}
            {logo}
          </div>
        )}
      </div>
    </Slot.Object>
  );
}
