import { compute, type CropConfig, facts, fill, image, object, Section, section, select, Slot, text, url } from "@homepages/concrete";

import { Icon } from "../../components/Icon";
import { MediaPlaceholder } from "../../components/MediaPlaceholder";
import { PageFrame } from "../../components/PageFrame";
import { PhotosGlyph } from "../../components/PhotosGlyph";
import { frameSlots } from "../../lib/frame-slots";
import { PAGE } from "../../lib/page";
import { Suite1 } from "../suite-1/section";
import { Suite2 } from "../suite-2/section";
import { Suite3 } from "../suite-3/section";
import { Suite4 } from "../suite-4/section";
import { Suite5 } from "../suite-5/section";
import { Suite6 } from "../suite-6/section";

// Availability, one table: every suite's floor, size, condition, timing and tour
// link, over a strip of three photos. Two suites or more. Every cell mirrors the
// suite's own page, where it is edited, so the two never disagree. No prices.
//
// The body is 960 x 684.

const PHOTO_CROP = { mode: "free" } as const satisfies CropConfig;
const photo = (label: string, brief: string) =>
  image({ label, crop: PHOTO_CROP, from: facts.property_media, source: fill.pick({ brief, reads: [facts.uploads] }) });
const caption = (n: number) => text.short({ label: `Photo ${String(n)} caption`, cap: 24, source: compute(() => "") });

type Suite = typeof Suite1;
const mirror = (s: Suite, k: number) => {
  const code = text.short({ label: "Suite", hidden: true, source: compute({ reads: [s.slots.name] }, (v) => (v || "").replace(/^(suite|unit|space)\s+/i, "")) });
  return object({
    label: compute(() => `Row ${String(k)}`),
    hidden: true,
    fields: {
      code,
      floor: text.short({ label: "Floor", hidden: true, source: s.slots.floor }),
      size: text.short({ label: "Size", hidden: true, source: compute({ reads: [s.slots.size] }, (v) => (v ? `${v} SF` : "")) }),
      condition: text.short({ label: "Condition", hidden: true, source: s.slots.short }),
      available: text.short({ label: "Available", hidden: true, source: s.slots.available }),
      tour: url({ label: "Tour link", hidden: true, source: s.slots.tour }),
    },
  });
};

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six"] as const;
const COLS = "grid grid-cols-[132px_124px_100px_404px_104px_96px] items-center";

export const Availability = section(
  {
    key: "availability",
    label: "Availability",
    display: {
      visibility: select({
        values: ["hidden", "visible"],
        source: compute({ reads: [facts.commercial_spaces.label] }, (labels) => (labels.length > 1 ? "visible" : "hidden")),
      }),
    },
    slots: {
      ...frameSlots(),
      title: text.short({
        label: "Title",
        cap: 44,
        source: compute({ reads: [facts.commercial_spaces.label, Suite1.slots.available, Suite2.slots.available, facts.listing_intent] }, (labels, a, b, intent) => {
          const n = labels.length;
          const now = /^now$/i.test(a || "") && /^now$/i.test(b || "");
          const many = `${WORDS[n] ?? String(n)} suites`;
          return intent === "for_rent" ? `${many} available${now ? " now" : ""}` : `${many} offered with the building`;
        }),
      }),
      row_1: mirror(Suite1, 1),
      row_2: mirror(Suite2 as unknown as Suite, 2),
      row_3: mirror(Suite3 as unknown as Suite, 3),
      row_4: mirror(Suite4 as unknown as Suite, 4),
      row_5: mirror(Suite5 as unknown as Suite, 5),
      row_6: mirror(Suite6 as unknown as Suite, 6),
      photo_1: photo("Photo 1", "A wide interior of the building. Never the cover's or the overview's photo, a floor plan or a map."),
      caption_1: caption(1),
      photo_2: photo("Photo 2", "Another interior, different from the photo beside it. Never a floor plan or a map."),
      caption_2: caption(2),
      photo_3: photo("Photo 3", "The entrance or the lobby. Never a floor plan or a map."),
      caption_3: caption(3),
    },
  },
  ({ slot, nav }) => {
    const rows = [slot.row_1, slot.row_2, slot.row_3, slot.row_4, slot.row_5, slot.row_6];
    const photos = [
      [slot.photo_1, slot.caption_1],
      [slot.photo_2, slot.caption_2],
      [slot.photo_3, slot.caption_3],
    ] as const;
    return (
      <Section id={nav.selfAnchor} className={PAGE}>
        <PageFrame
          page="availability"
          name="Availability"
          property={<Slot.Text slot={slot.bar_property} as="span" selectable={false} />}
          brokerage={<Slot.Text slot={slot.brokerage} as="span" selectable={false} />}
        >
          <div className="flex h-684 w-960 flex-col">
            <Slot.Text slot={slot.title} as="h2" className="type-title" />
            <div className={`${COLS} mt-16 border-b border-ink pb-8`}>
              {["Suite", "Floor", "Size", "Condition", "Available", "Tour"].map((c, i) => (
                <p key={c} className={`type-label ${i === 5 ? "text-right" : ""}`}>
                  {c}
                </p>
              ))}
            </div>
            {rows.map((r, i) => (
              <Slot.Object key={i} slot={r} as="div" className={r.code.present ? `${COLS} h-44 border-b border-line` : "hidden"}>
                <Slot.Text slot={r.code} as="p" className="type-head truncate pr-12" />
                <Slot.Text slot={r.floor} as="p" className="type-body truncate pr-12" />
                <Slot.Text slot={r.size} as="p" className="type-body tabular" />
                <Slot.Text slot={r.condition} as="p" className="type-body truncate pr-16 text-mute" />
                <Slot.Text slot={r.available} as="p" className="type-body" />
                <div className="flex justify-end">
                  <Slot.Url slot={r.tour} as="a" className={r.tour.present ? "type-eyebrow flex items-center gap-6 text-ink!" : "hidden"}>
                    <Icon name="play" className="size-12" />
                    View
                  </Slot.Url>
                  {r.tour.present ? null : <span className="type-body text-mute">—</span>}
                </div>
              </Slot.Object>
            ))}
            <div className="mt-16 grid min-h-0 flex-1 grid-cols-3 gap-10">
              {photos.map(([p, c], i) => (
                <div key={i} className="relative min-h-0 overflow-hidden bg-tint">
                  <Slot.Image slot={p} frame={false} fit="cover" className="concrete-image-frame absolute inset-0 h-full w-full max-w-none" />
                  {p.present ? null : <MediaPlaceholder icon={<PhotosGlyph className="size-28" />} label="Photo" className="pointer-events-none absolute inset-0 text-mute" />}
                  <Slot.Text slot={c} as="p" className={c.present ? "type-small absolute bottom-8 left-8 bg-ink px-6 py-2 text-white" : "hidden"} />
                </div>
              ))}
            </div>
          </div>
        </PageFrame>
      </Section>
    );
  },
);
