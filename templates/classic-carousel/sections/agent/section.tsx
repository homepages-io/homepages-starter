// The agent slide, in two arrangements: `portrait` (title, tall photo, bio and quote
// stacked) and `split` (a half-bleed photo beside a pullquote and the contact block).
// Which reads better is a taste call on the bio, so the fill seeds it and the user can
// overturn it. The quote's cap is the most both arrangements hold (the split's column the
// tighter; the portrait until its photo is down to half its height), and its own length is
// its brief's. The title's is the most its two lines hold, the eyebrow's its one; the
// name's and the agent title's the most a line of the split's column holds, and the bio's
// the most the portrait holds with the quote at its cap.
import { compute, email, facts, fill, image, phone, row, Section, section, select, Slot, text } from "@homepages/concrete";
// Per-icon module, not the `lucide-react` barrel: see ../../lucide-icons.d.ts.
import UserRound from "lucide-react/dist/esm/icons/user-round.mjs";

import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { SlideFooter } from "@/components/SlideFooter";
import { SlideHeader } from "@/components/SlideHeader";
import { PROPERTY } from "@/fill-reads";
import { bandCity, bandName } from "@/lib/wordmark";

// The primary contact, the first row in the user's order in Details. Hidden: a top-level
// row draws no marker to choose another with.
const agent = row({
  label: "Agent",
  hidden: true,
  required: true,
  from: facts.contacts,
  source: compute({ reads: [facts.contacts], requires: [facts.contacts] }, (contacts) => contacts[0] ?? null),
});

export const Agent = section(
  {
    key: "agent",
    label: "Your Agent",
    required: true,
    display: {
      // A call on the bio alone: the headshot is a bake, not a fact a fill reads, and the
      // quote is this section's own write. It reads the contacts table rather than
      // `agent.bio`, since a display entry's fill carries no row-member read to the model.
      variant: select({
        from: ["portrait", "split"],
        source: fill.pick({
          reads: [...PROPERTY, facts.contacts],
          brief: "Portrait when the agent's bio is substantial enough to carry a stacked column of its own; split when it is short or absent, so the slide leans on the photo and the contact block instead. Judge it by the primary contact's bio.",
        }),
      }),
    },
    slots: {
      agent,
      name: text.short({ label: "Property name", required: true, cap: 35, source: compute({ reads: [facts.address], requires: [facts.address.street] }, bandName) }),
      city: text.short({ label: "City", required: true, cap: 22, source: compute({ reads: [facts.address.city], requires: [facts.address.city] }, bandCity) }),
      title: text.short({ label: "Title", when: "portrait", cap: 31, source: compute(() => "Get to meet the realtor") }),
      eyebrow: text.short({ label: "Eyebrow", when: "split", cap: 27, source: compute(() => "Your agent") }),
      headshot: image({
        label: "Headshot",
        required: true,
        source: agent.headshot,
        crop: { mode: "free" },
      }),
      bio: text.long({ label: "Bio", when: "portrait", cap: 536, source: agent.bio }),
      quote: text.medium({
        label: "Quote",
        cap: 277,
        source: fill.write({
          reads: [...PROPERTY, agent.bio],
          brief: "The quote on the agent's slide, the agent's own words in the first person to someone thinking of working with them: how they run the process, in one spoken sentence of about twenty words drawn from their bio where they have one.",
        }),
      }),
      agent_name: text.short({ label: "Name", required: true, cap: 27, source: agent.name }),
      agent_title: text.short({ label: "Agent title", required: true, cap: 27, source: agent.title }),
      email: email({ label: "Email", when: "split", required: true, source: agent.email }),
      phone: phone({ label: "Phone", when: "split", required: true, source: agent.phone }),
    },
  },
  // The footer carries the agent's name where every other slide carries the brokerage:
  // this slide is the agent's, and the copy is unselectable since the body prints it.
  ({ slot, nav, variant }) => (
    <Section id={nav.selfAnchor} className="bg-ground text-ink flex-1 flex flex-col min-h-0">
      <SlideHeader name={slot.name} city={slot.city} />
      {variant === "portrait" ? (
        <div className="flex min-h-0 flex-1 flex-col px-gutter pt-[52px]">
          {/* Narrow enough to break as the design does: "Get to meet / the realtor". */}
          <Slot.Text slot={slot.title} as="h2" className="max-w-[12ch] text-title font-medium leading-[1.08] tracking-[-1.6px] [text-wrap:balance]" />
          <div className="relative mt-[42px] min-h-0 flex-1 bg-beige-4">
            <Slot.Image slot={slot.headshot} frame={false} className="absolute inset-0 h-full w-full object-cover object-[center_18%]" />
            {slot.headshot.present ? null : <MediaPlaceholder icon={<UserRound className="size-[44px]" strokeWidth={1.4} />} label="Photo coming soon" className="pointer-events-none absolute inset-0 text-ink-dim" />}
          </div>
          <Slot.Text slot={slot.bio} as="p" className="mt-[36px] text-body leading-[1.42]" />
          <p className="mt-[22px] text-body leading-[1.42] text-ink-dim">
            &ldquo;
            <Slot.Text slot={slot.quote} as="span" />
            &rdquo;
          </p>
          <div className="mt-[30px] text-[25px]">
            <Slot.Text slot={slot.agent_name} as="span" className="font-medium" />
            {", "}
            <Slot.Text slot={slot.agent_title} as="span" className="text-ink-dim" />
          </div>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col px-gutter pb-[6px] pt-[52px]">
          <div className="grid min-h-0 flex-1 grid-cols-[1.06fr_1fr] items-stretch gap-[52px]">
            <div className="relative -ml-gutter bg-beige-4">
              <Slot.Image slot={slot.headshot} frame={false} className="absolute inset-0 h-full w-full object-cover object-[center_14%]" />
              {slot.headshot.present ? null : <MediaPlaceholder icon={<UserRound className="size-[44px]" strokeWidth={1.4} />} label="Photo coming soon" className="pointer-events-none absolute inset-0 text-ink-dim" />}
            </div>
            <div className="flex flex-col justify-center pr-[6px]">
              <Slot.Text slot={slot.eyebrow} as="div" className="text-eyebrow font-medium uppercase tracking-[2.2px] text-ink-dim" />
              <p className="mt-[22px] text-[44px] font-medium leading-[1.16] tracking-[-1.4px]">
                &ldquo;
                <Slot.Text slot={slot.quote} as="span" />
                &rdquo;
              </p>
              <div className="mb-[26px] mt-[34px] h-px bg-ink-hairline" />
              <Slot.Text slot={slot.agent_name} as="div" className="text-[32px] font-medium tracking-[-0.5px]" />
              <Slot.Text slot={slot.agent_title} as="div" className="mt-[4px] text-body text-ink-dim" />
              <div className="mt-[22px] flex flex-col gap-[2px] text-body text-ink-dim">
                <Slot.Email slot={slot.email} />
                <Slot.Phone slot={slot.phone} />
              </div>
            </div>
          </div>
        </div>
      )}
      <SlideFooter label="Your Agent" brand={slot.agent_name} selectable={false} />
    </Section>
  ),
);
