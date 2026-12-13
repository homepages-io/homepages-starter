// The single-photo slide: one interior photo, optionally captioned below. Captioned or
// clean is a taste call on the photo at hand, so the fill seeds it and the user can
// overturn it; the caption's fields gate on the captioned case. Each caption line's cap is
// the most its one line holds.
import { compute, facts, fill, image, object, row, Section, section, select, Slot, text } from "@homepages/concrete";
// Per-icon module, not the `lucide-react` barrel: see ../../lucide-icons.d.ts.
import ImageIcon from "lucide-react/dist/esm/icons/image.mjs";

import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { SlideFooter } from "@/components/SlideFooter";
import { SlideHeader } from "@/components/SlideHeader";
import { PROPERTY } from "@/fill-reads";
import { bandCity, bandName } from "@/lib/wordmark";

// What the slide's photo is chosen to be, stated once so the two independent calls (which
// upload, and whether to caption it) ask the same question. Neither sees the other's
// answer, so the variant re-runs the selection test over the pool rather than naming
// "the photo the section chose", which would reach it as nothing.
const HERO_INTERIOR =
  "single strongest interior photo — a hero room with depth and natural light, not a detail shot";

// The primary contact, the first row in the user's order in Details. Hidden: a top-level
// row draws no marker to choose another with.
const agent = row({
  label: "Agent",
  hidden: true,
  from: facts.contacts,
  source: compute({ reads: [facts.contacts] }, (contacts) => contacts[0] ?? null),
});

const photo = image({
  label: "Photo",
  crop: { mode: "free" },
  from: facts.property_media,
  source: fill.pick({ brief: `The ${HERO_INTERIOR}.` }),
});

export const Photo = section(
  {
    key: "photo",
    label: "Inside",
    required: true,
    display: {
      visibility: select({
        from: ["visible", "hidden"],
        source: compute({ reads: [photo] }, (picked) => (picked ? "visible" : "hidden")),
      }),
      variant: select({
        from: ["captioned", "clean"],
        source: fill.pick({
          // A fill sees exactly its own reads, so the pool it judges is named here.
          reads: [...PROPERTY, facts.property_media],
          brief: `Judge the ${HERO_INTERIOR} — the one this slide will show. Captioned when that photo shows a nameable room or space worth labeling; clean when it speaks for itself.`,
        }),
      }),
    },
    slots: {
      agent,
      name: text.short({ label: "Property name", required: true, cap: 35, source: compute({ reads: [facts.address], requires: [facts.address.street] }, bandName) }),
      city: text.short({ label: "City", required: true, cap: 22, source: compute({ reads: [facts.address.city], requires: [facts.address.city] }, bandCity) }),
      photo,
      caption_block: object({
        label: compute(() => "Caption"),
        fields: {
          caption: text.short({
            label: "Caption",
            cap: 69,
            when: "captioned",
            source: fill.write({
              reads: [...PROPERTY, photo],
              brief: "The label under the slide's photo, for someone moving through the carousel: the room or space the photo shows, as a gallery label of a few words with no final period. Answer with the bare value alone, never a sentence.",
            }),
          }),
          caption_detail: text.short({
            label: "Caption detail",
            cap: 69,
            when: "captioned",
            source: fill.write({
              reads: [...PROPERTY, photo],
              // The brief's empty answer is valid; without `none` it is retried.
              none: true,
              brief: "The small line under the label on the slide's photo, telling the reader where in the property that space sits: a unit or floor in a few words, with no final period. Answer with the bare value alone, never a sentence. With neither in the facts it is empty.",
            }),
          }),
        },
      }),
      brand: text.short({ label: "Brand line", cap: 51, source: agent.org_name }),
    },
  },
  ({ slot, nav, variant }) => (
    <Section id={nav.selfAnchor} className="bg-ground text-ink flex-1 flex flex-col min-h-0">
      <SlideHeader name={slot.name} city={slot.city} />
      <div className="flex flex-1 min-h-0 flex-col pt-[44px]">
        <div className="relative mx-gutter min-h-0 flex-1 bg-beige-4">
          <Slot.Image slot={slot.photo} frame={false} className="absolute inset-0 h-full w-full object-cover" />
          {/* Over the empty photo, letting a click through to its slot. */}
          {slot.photo.present ? null : <MediaPlaceholder icon={<ImageIcon className="size-[44px]" strokeWidth={1.4} />} label="Photo coming soon" className="pointer-events-none absolute inset-0 text-ink-dim" />}
        </div>
        {variant === "captioned" ? (
          <Slot.Object slot={slot.caption_block} as="div" className="px-gutter pt-[26px] text-body leading-[1.42]">
            <Slot.Text slot={slot.caption_block.caption} as="div" />
            <Slot.Text slot={slot.caption_block.caption_detail} as="div" className="text-ink-dim" />
          </Slot.Object>
        ) : null}
      </div>
      <SlideFooter label="Gallery" brand={slot.brand} />
    </Section>
  ),
);
