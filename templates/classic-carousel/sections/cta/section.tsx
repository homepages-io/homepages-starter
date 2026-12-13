// The dark closing slide: a question headline over its fixed reply, a one-line pitch, the
// site call to action (a button or a browser-style URL bar, a taste call the fill seeds),
// the agent's contact columns, and the address ghosted huge along the bottom edge. The
// question's and the line's caps are the most the slide holds between the header and the
// footer, both at their caps at once; their own lengths are their briefs'. The reply takes
// the most its one line holds.
import { address, compute, email, facts, fill, phone, row, Section, section, select, Slot, text } from "@homepages/concrete";

import { SlideFooter } from "@/components/SlideFooter";
import { SlideHeader } from "@/components/SlideHeader";
import { PROPERTY } from "@/fill-reads";
import { addressLine } from "@/lib/address-line";
import { displayUrl } from "@/lib/format";
import { bandCity, bandName } from "@/lib/wordmark";
import { addressOneLine } from "./lib/address-one-line";

// The primary contact, the first row in the user's order in Details. Hidden: a top-level
// row draws no marker to choose another with.
const agent = row({
  label: "Agent",
  hidden: true,
  required: true,
  from: facts.contacts,
  source: compute({ reads: [facts.contacts], requires: [facts.contacts] }, (contacts) => contacts[0] ?? null),
});

export const Cta = section(
  {
    key: "cta",
    label: "Get in Touch",
    required: true,
    display: {
      // A fill sees exactly its own reads, so the website it judges is named here: the
      // contacts table, in order, since a display entry's fill carries no row-member read
      // (`agent.website`) to the model.
      variant: select({
        from: ["button", "urlbar"],
        source: fill.pick({
          reads: [...PROPERTY, facts.contacts],
          brief: "Urlbar when the agent's website URL is short and clean enough to read as a browser bar; button otherwise, including when there is no URL. Judge it by the primary contact's website.",
        }),
      }),
    },
    slots: {
      agent,
      name: text.short({ label: "Property name", required: true, cap: 35, source: compute({ reads: [facts.address], requires: [facts.address.street] }, bandName) }),
      city: text.short({ label: "City", required: true, cap: 22, source: compute({ reads: [facts.address.city], requires: [facts.address.city] }, bandCity) }),
      headline: text.short({
        label: "Headline",
        cap: 145,
        source: fill.write({
          reads: PROPERTY,
          brief: "The closing question on the carousel's last slide, put to the reader: whether this could be their next home, in one short line of about eight words.",
        }),
      }),
      reply: text.short({ label: "Reply", cap: 26, source: compute(() => "Get in touch") }),
      subline: text.medium({
        label: "Subline",
        cap: 217,
        source: fill.write({
          reads: PROPERTY,
          brief: "The line under that question, read by someone ready to see more: what the property's full website holds for them beyond this carousel, in one line of about twelve words.",
        }),
      }),
      // The agent's own site: the property has no site fact of its own.
      site_url: text.short({ label: "Website", when: "urlbar", cap: 57, source: agent.website }),
      phone: phone({ label: "Phone", required: true, source: agent.phone }),
      email: email({ label: "Email", required: true, source: agent.email }),
      office_address: address({ label: "Office address", source: agent.address }),
      brand: text.short({ label: "Brand line", required: true, cap: 51, source: agent.org_name }),
      // Ghosted past both edges by design, so its cap is the cover's address line's.
      marquee_line: text.short({
        label: "Marquee line",
        cap: 56,
        source: compute({ reads: [facts.address.street, facts.address.city, facts.address.state] }, (street, city, state) => addressLine(street, city, state, " ")),
      }),
    },
  },
  ({ slot, nav, variant }) => (
    <Section id={nav.selfAnchor} className="bg-ink text-ground relative flex-1 flex flex-col min-h-0 overflow-hidden">
      <SlideHeader name={slot.name} city={slot.city} tone="dark" />
      <div className="relative z-[2] flex min-h-0 flex-1 flex-col justify-center px-gutter">
        <div className="text-display font-medium leading-[1.04] tracking-[-2.4px]">
          <Slot.Text slot={slot.headline} as="span" />
          <br />
          <Slot.Text slot={slot.reply} as="span" className="text-beige-1" />
        </div>
        <Slot.Text slot={slot.subline} as="p" className="mt-[44px] max-w-[800px] text-body leading-[1.42] text-beige-4" />
        {variant === "button" ? (
          <div className="mt-[52px]">
            <span className="inline-flex items-center gap-[14px] rounded-btn bg-ground px-[30px] py-[20px] text-base font-medium text-ink">
              View the full site
            </span>
          </div>
        ) : (
          <div className="mt-[48px] flex items-center gap-[18px] self-start rounded-bar border border-ground-line bg-ground-tint px-[28px] py-[24px]">
            <span className="flex gap-[8px]" aria-hidden>
              <i className="block size-[12px] rounded-full bg-ground-line" />
              <i className="block size-[12px] rounded-full bg-ground-line" />
              <i className="block size-[12px] rounded-full bg-ground-line" />
            </span>
            <Slot.Text slot={slot.site_url} as="span" format={displayUrl} className="text-[30px] font-medium tracking-[-0.5px]" />
          </div>
        )}
        <div className="mt-[88px] flex gap-[64px]">
          <div>
            <div className="mb-[10px] text-base text-beige-1">Contact us</div>
            <Slot.Phone slot={slot.phone} className="block text-base" />
            <Slot.Email slot={slot.email} className="block text-base" />
          </div>
          <div>
            <div className="mb-[10px] text-base text-beige-1">Visit us</div>
            <Slot.Address slot={slot.office_address} as="div" className="max-w-[420px] text-base">
              {addressOneLine}
            </Slot.Address>
          </div>
        </div>
      </div>
      <SlideFooter label="Get in Touch" brand={slot.brand} tone="dark" />
      <Slot.Text
        slot={slot.marquee_line}
        as="div"
        format={(line) => `${line} · ${line}`}
        className="pointer-events-none absolute -bottom-[62px] left-0 right-0 z-[1] whitespace-nowrap text-[118px] font-medium tracking-[-3px] text-ground-ghost"
      />
    </Section>
  ),
);
