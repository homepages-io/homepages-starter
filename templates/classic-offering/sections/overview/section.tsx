import { bindItems, compute, facts, fill, image, list, object, Section, section, select, Slot, text } from "@homepages/concrete";

import { Icon, ICON_OPTIONS } from "../../components/Icon";
import { MediaPlaceholder } from "../../components/MediaPlaceholder";
import { PageFrame } from "../../components/PageFrame";
import { PhotosGlyph } from "../../components/PhotosGlyph";
import { frameSlots } from "../../lib/frame-slots";
import { PAGE } from "../../lib/page";
import { PROPERTY } from "../../lib/reads";

// Property overview: the kind of offering and a headline, a
// short summary, three highlights with an icon each, and the facts table at the foot; three
// photos on the right, one tall and two stacked.
//
// The body is 960 x 684: the text column 401, the photos 521 (255 + 10 + 256).

const NO_PRICE = "When the property is for lease, never state a rent, a rate or a price.";

const photo = (label: string, brief: string) =>
  image({ label, crop: { mode: "free" }, from: facts.property_media, source: fill.pick({ brief, reads: [facts.uploads] }) });
const caption = (label: string) => text.short({ label, cap: 24, source: compute(() => "") });

// Design-stage briefs throughout: worded properly once the pages are signed off.
export const Overview = section(
  {
    key: "overview",
    label: "Property overview",
    required: true,
    slots: {
      ...frameSlots(),
      heading: object({
        label: compute(() => "Heading"),
        fields: {
          eyebrow: text.short({
            label: "Eyebrow",
            cap: 40,
            source: compute({ reads: [facts.listing_intent, facts.commercial_spaces.use] }, (intent, uses) => {
              const use = uses?.[0]?.split(/\s*\/\s*/)[0] ?? null;
              const deal = intent === "for_rent" ? "For lease" : "For sale";
              return use ? `${use} · ${deal}` : deal;
            }),
          }),
          title: text.short({ label: "Title", cap: 48, source: fill.write({ reads: PROPERTY, brief: `The headline: what is offered, with the number of suites and their size range when there are several ("Five office suites, 1,600–2,880 SF"). ${NO_PRICE}` }) }),
          intro: text.medium({ label: "Introduction", cap: 190, source: fill.write({ reads: PROPERTY, brief: `One or two sentences under the headline: the building and where it sits. ${NO_PRICE}` }) }),
        },
      }),
      highlights: list({
        label: "Highlights",
        max: 3,
        source: fill.write({ reads: PROPERTY, brief: `Three highlights, each a lead of two to five words. ${NO_PRICE}` }),
        item: (el) => {
          const lead = text.short({ label: "Highlight", cap: 32, source: el });
          return object({
            label: lead,
            fields: {
              lead,
              detail: text.short({ label: "Detail", cap: 64, source: fill.write({ reads: [...PROPERTY, el], brief: `The detail under this highlight, on one line. ${NO_PRICE}` }) }),
              icon: select({ label: "Icon", values: ICON_OPTIONS, source: fill.pick({ reads: [el], brief: "The icon that fits this highlight." }) }),
            },
          });
        },
      }),
      facts: list({
        label: "Facts",
        max: 8,
        source: fill.write({ reads: PROPERTY, brief: `The labels of the property's facts table. On a lease: suites available, space use, condition, lease rate (its value is always "Upon request"), lease term, available, zoning, and the walk to the nearest rail station. ${NO_PRICE}` }),
        item: (el) => {
          const name = text.short({ label: "Label", cap: 24, source: el });
          return object({
            label: name,
            fields: {
              name,
              fact: text.short({ label: "Value", cap: 32, source: fill.write({ reads: [...PROPERTY, el], brief: `This fact's value, from the property's facts and documents only. ${NO_PRICE}` }) }),
            },
          });
        },
      }),
      photo_left: photo("Tall photo", "The building's street front. Never the cover's photo, a floor plan or a map."),
      caption_left: caption("Tall photo caption"),
      photo_top: photo("Upper photo", "An interior detail with character. Never a floor plan or a map."),
      caption_top: caption("Upper photo caption"),
      photo_bottom: photo("Lower photo", "A bright interior. Never a floor plan or a map."),
      caption_bottom: caption("Lower photo caption"),
    },
  },
  ({ slot, nav }) => {
    const photos = [
      [slot.photo_left, slot.caption_left, "row-span-2"],
      [slot.photo_top, slot.caption_top, ""],
      [slot.photo_bottom, slot.caption_bottom, ""],
    ] as const;
    return (
      <Section id={nav.selfAnchor} className={PAGE}>
        <PageFrame
          page="overview"
          name="Property overview"
          property={<Slot.Text slot={slot.bar_property} as="span" selectable={false} />}
          brokerage={<Slot.Text slot={slot.brokerage} as="span" selectable={false} />}
        >
          <div className="absolute top-0 left-0 flex h-684 w-401 flex-col">
            <Slot.Object slot={slot.heading} as="div" className="flex flex-col">
              <Slot.Text slot={slot.heading.eyebrow} as="p" className="type-eyebrow" />
              <Slot.Text slot={slot.heading.title} as="h2" className="type-title mt-12" />
              <Slot.Text slot={slot.heading.intro} as="p" className="type-body mt-12" />
            </Slot.Object>

            <Slot.List slot={slot.highlights} as="ul" className="mt-16 flex flex-col border-t border-line">
              {bindItems(slot.highlights).map((item) => (
                <Slot.Object key={item.index} slot={item} as="li" className="grid grid-cols-[18px_1fr] gap-12 border-b border-line py-10">
                  <span className="pt-2 text-ink">
                    <Slot.Select slot={item.icon} as="span">
                      <Icon name={item.icon.value} className="size-16" />
                    </Slot.Select>
                  </span>
                  <div className="min-w-0">
                    <Slot.Text slot={item.lead} as="p" className="type-strong" />
                    <Slot.Text slot={item.detail} as="p" className="type-small truncate text-mute" />
                  </div>
                </Slot.Object>
              ))}
            </Slot.List>

            <Slot.List slot={slot.facts} as="dl" className="mt-auto flex flex-col border-t border-line">
              {bindItems(slot.facts).map((item) => (
                <Slot.Object key={item.index} slot={item} as="div" className="flex items-baseline justify-between gap-16 border-b border-line py-4">
                  <Slot.Text slot={item.name} as="dt" className="type-body text-mute" />
                  <Slot.Text slot={item.fact} as="dd" className="type-body text-right" />
                </Slot.Object>
              ))}
            </Slot.List>
          </div>

          <div className="absolute top-0 left-439 grid h-684 w-521 grid-cols-2 grid-rows-2 gap-10">
            {photos.map(([p, c, span], i) => (
              <div key={i} className={`relative min-h-0 overflow-hidden bg-tint ${span}`}>
                <Slot.Image slot={p} frame={false} fit="cover" className="concrete-image-frame absolute inset-0 h-full w-full max-w-none" />
                {p.present ? null : <MediaPlaceholder icon={<PhotosGlyph className="size-28" />} label="Photo" className="pointer-events-none absolute inset-0 text-mute" />}
                <Slot.Text slot={c} as="p" className={c.present ? "type-small absolute bottom-8 left-8 bg-ink px-6 py-2 text-white" : "hidden"} />
              </div>
            ))}
          </div>
        </PageFrame>
      </Section>
    );
  },
);
