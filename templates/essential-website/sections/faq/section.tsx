import { compute, fill, list, object, Section, section, text } from "@homepages/concrete";
import { PROPERTY } from "@/fill-reads";

import FaqAccordion from "./FaqAccordion.island";

// The question accordion. The editor's one sidebar card is the `faq_items` list, drawn in
// FaqAccordion.island.tsx; each question row marks itself as the list's object.
// The briefs: rows are fact-only (a subject the facts leave open
// is skipped, never deferred to "the agent") and the answers speak to the visitor in one
// voice that names no agent. The closing row is fixed copy, not a fill: it sends the visitor
// to this site's own contact options, the header's contact button ("Schedule a visit") and
// the footer's lead form, so the page itself carries the next step.
export const Faq = section(
  {
    key: "faq",
    label: "FAQ",
    slots: {
      section_title: text.medium({
        label: "Section title",
        cap: 90,
        source: compute(() => "Frequently Asked Questions"),
      }),
      faq_items: list({
        label: "Questions",
        min: 1,
        max: 7,
        source: fill.write({
          reads: PROPERTY,
          brief: "The questions of the page's FAQ, in the words of a visitor weighing this property: the things such a visitor asks that this property's facts answer, each a short plain question on one subject, never two joined by \"and\" or \"or\", with the property's name left out.",
        }),
        item: (el) => {
          const question = text.medium({ label: "Question", cap: 120, source: el });
          return object({
            label: question,
            fields: {
              question,
              answer: text.long({
                label: "Answer",
                // The accordion grows with its answer, so nothing breaks at any length; the
                // cap stays the length an answer was drawn for.
                cap: 300,
                source: fill.write({
                  reads: [...PROPERTY, el],
                  brief: "The answer under this question in the page's FAQ, a plain reply addressed to the visitor as \"you\": the answer itself in the first words, yes or no where the question allows, then the specifics of this property that bear on it, and there it ends. It has no \"I\" or \"we\", names no agent, gives no phone number, email or web address and says nothing of where its facts come from. Where the property's facts leave the question open, the answer sends the visitor to the form at the bottom of the page.",
                }),
              }),
            },
          });
        },
      }),
      visit_row: object({
        label: compute(() => "Arranging a visit"),
        fields: {
          question: text.medium({
            label: "Question",
            cap: 120,
            source: compute(() => "How do I arrange a visit?"),
          }),
          answer: text.long({
            label: "Answer",
            cap: 300,
            source: compute(() => "Use the contact button at the top of this page and choose Schedule a visit. For anything else, send a question through the form at the bottom of the page."),
          }),
        },
      }),
    },
  },
  ({ slot, nav }) => (
    <Section id={nav.selfAnchor} className="bg-background text-ink">
      <div className="lg:px-4 min-[120.0625rem]:px-0">
        <div className="w-full bg-surface py-12 lg:py-20">
          <div className="flex w-full flex-col px-4 md:px-5 lg:px-4 bp1440:px-5 bp1920:mx-auto bp1920:max-w-[95rem] bp1920:px-0">
            <FaqAccordion bindings={slot} />
          </div>
        </div>
      </div>
    </Section>
  ),
);
