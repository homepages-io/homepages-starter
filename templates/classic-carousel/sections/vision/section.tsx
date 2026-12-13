// The statement slide: one large paragraph whose lead reads in ink and whose continuation
// dims, a treatment the residence slide repeats. The halves are two slots because the
// split point is content, not presentation; they edit as one `object`. Both halves' caps
// are the most the slide holds above its footer, both at their caps at once; their own
// lengths are their briefs'.
import { compute, facts, fill, object, row, Section, section, Slot, text } from "@homepages/concrete";

import { SlideFooter } from "@/components/SlideFooter";
import { SlideHeader } from "@/components/SlideHeader";
import { PROPERTY } from "@/fill-reads";
import { bandCity, bandName } from "@/lib/wordmark";

// The primary contact, the first row in the user's order in Details. Hidden: a top-level
// row draws no marker to choose another with.
const agent = row({
  label: "Agent",
  hidden: true,
  from: facts.contacts,
  source: compute({ reads: [facts.contacts] }, (contacts) => contacts[0] ?? null),
});

export const Vision = section(
  {
    key: "vision",
    label: "The Vision",
    required: true,
    slots: {
      agent,
      name: text.short({ label: "Property name", required: true, cap: 35, source: compute({ reads: [facts.address], requires: [facts.address.street] }, bandName) }),
      city: text.short({ label: "City", required: true, cap: 22, source: compute({ reads: [facts.address.city], requires: [facts.address.city] }, bandCity) }),
      statement_block: object({
        label: compute(() => "Statement"),
        fields: {
          statement: text.medium({
            label: "Statement (lead)",
            cap: 345,
            source: fill.write({
              reads: PROPERTY,
              brief: "The opening of the carousel's statement slide, read by someone who has stopped to look: what this property is and who it is for, the thesis of the listing in one sentence of about twenty words.",
            }),
          }),
          statement_more: text.long({
            label: "Statement (continuation)",
            cap: 691,
            source: fill.write({
              reads: PROPERTY,
              brief: "The rest of the paragraph on the statement slide, carrying on from the sentence that says what the property is and who it is for: its interiors and their light, then what the location gives everyday life, in two short sentences of about forty words in all.",
            }),
          }),
        },
      }),
      brand: text.short({ label: "Brand line", cap: 51, source: agent.org_name }),
    },
  },
  ({ slot, nav }) => (
    <Section id={nav.selfAnchor} className="bg-ground text-ink flex-1 flex flex-col min-h-0">
      <SlideHeader name={slot.name} city={slot.city} />
      <div className="flex-1 min-h-0 px-gutter pt-[130px]">
        <Slot.Object slot={slot.statement_block} as="p" className="text-[38px] font-medium leading-[1.34] tracking-[-0.6px]">
          <Slot.Text slot={slot.statement_block.statement} as="span" />{" "}
          <Slot.Text slot={slot.statement_block.statement_more} as="span" className="text-ink-dim" />
        </Slot.Object>
      </div>
      <SlideFooter label="The Vision" brand={slot.brand} />
    </Section>
  ),
);
