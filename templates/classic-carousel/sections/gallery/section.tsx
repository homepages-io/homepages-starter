// The three-photo grid: one wide shot over a two-up pair. Three slots, not a list, since
// each has its own fixed box and its own pick brief. An empty slot among the three hides
// the slide: a grid with holes is worse than no grid.
import { compute, facts, fill, image, row, Section, section, select, Slot, text } from "@homepages/concrete";
// Per-icon modules, not the `lucide-react` barrel: see ../../lucide-icons.d.ts.
import Images from "lucide-react/dist/esm/icons/images.mjs";

import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { SlideFooter } from "@/components/SlideFooter";
import { SlideHeader } from "@/components/SlideHeader";
import { bandCity, bandName } from "@/lib/wordmark";

// The primary contact, the first row in the user's order in Details. Hidden: a top-level
// row draws no marker to choose another with.
const agent = row({
  label: "Agent",
  hidden: true,
  from: facts.contacts,
  source: compute({ reads: [facts.contacts] }, (contacts) => contacts[0] ?? null),
});

const photo_main = image({
  label: "Wide photo",
  crop: { mode: "locked", aspect: 904 / 620, aspectLabel: "Wide" },
  from: facts.property_media,
  source: fill.pick({ brief: "The strongest wide living-space photo — the room with the most depth and light." }),
});

const photo_left = image({
  label: "Lower-left photo",
  crop: { mode: "locked", aspect: 445 / 459, aspectLabel: "Square" },
  from: facts.property_media,
  source: fill.pick({ brief: "A second interior with a different character than the wide shot — kitchen or bath detail." }),
});

const photo_right = image({
  label: "Lower-right photo",
  crop: { mode: "locked", aspect: 445 / 459, aspectLabel: "Square" },
  from: facts.property_media,
  source: fill.pick({ brief: "A third distinct space — bedroom, outdoor area, or a finish detail. Never repeat the other two." }),
});

export const Gallery = section(
  {
    key: "gallery",
    label: "Gallery",
    required: true,
    display: {
      visibility: select({
        from: ["visible", "hidden"],
        source: compute({ reads: [photo_main, photo_left, photo_right] }, (main, left, right) => (main && left && right ? "visible" : "hidden")),
      }),
    },
    slots: {
      agent,
      name: text.short({ label: "Property name", required: true, cap: 35, source: compute({ reads: [facts.address], requires: [facts.address.street] }, bandName) }),
      city: text.short({ label: "City", required: true, cap: 22, source: compute({ reads: [facts.address.city], requires: [facts.address.city] }, bandCity) }),
      photo_main,
      photo_left,
      photo_right,
      brand: text.short({ label: "Brand line", cap: 51, source: agent.org_name }),
    },
  },
  ({ slot, nav }) => (
    <Section id={nav.selfAnchor} className="bg-ground text-ink flex-1 flex flex-col min-h-0">
      <SlideHeader name={slot.name} city={slot.city} />
      <div className="mx-gutter mt-[44px] grid min-h-0 flex-1 grid-rows-[1.35fr_1fr] gap-[14px]">
        <div className="relative bg-beige-4">
          <Slot.Image slot={slot.photo_main} frame={false} className="absolute inset-0 h-full w-full object-cover" />
          {/* With no photo at all, the large cell speaks for the grid, over its empty
              photo so a click still selects the slot. */}
          {slot.photo_main.present || slot.photo_left.present || slot.photo_right.present ? null : <MediaPlaceholder icon={<Images className="size-[44px]" strokeWidth={1.4} />} label="Photos coming soon" className="pointer-events-none absolute inset-0 text-ink-dim" />}
        </div>
        <div className="grid min-h-0 grid-cols-2 gap-[14px]">
          <div className="relative bg-beige-4">
            <Slot.Image slot={slot.photo_left} frame={false} className="absolute inset-0 h-full w-full object-cover" />
          </div>
          <div className="relative bg-beige-4">
            <Slot.Image slot={slot.photo_right} frame={false} className="absolute inset-0 h-full w-full object-cover" />
          </div>
        </div>
      </div>
      <SlideFooter label="Gallery" brand={slot.brand} />
    </Section>
  ),
);
