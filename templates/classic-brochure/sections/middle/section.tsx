import { bindItems, compute, facts, fill, list, number, object, row, Section, section, select, Slot, text } from "@homepages/concrete";

import { ArrowIcon } from "@/components/icons";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { PROPERTY } from "@/fill-reads";
import { Back } from "../back/section";
import { FeatureGlyph } from "./components/FeatureGlyph";
import { ICON_GUIDE, ICON_OPTIONS } from "./lib/catalog";
import { bannerText, FEATURE_ROWS, formatBeds, type TableLayout, TABLE_ROWS, tableCase, tableLayout } from "./lib/table-layout";

// The inside middle panel: the property overview, then the residences table or, for one
// home, a longer description, over the finishes and features list at the panel's foot. The
// variant, computed from the unit count and switchable by the user: `single` the
// description, `few` the table, `many` the table over a banner sending the reader to the
// link (the right panel mirrors it). The few case sizes its table by the units it binds, and
// with it how many features print. Positions are design px.

// Every text's cap is the most the panel holds before something breaks, in every case that
// draws it, with every feature and the other texts at their caps: the few case's seven-row
// table leaves the title, summary and feature lines no more than they had, while the single
// case's description, under them, runs to ten lines. A one-line text's cap is the most
// its line holds.

const FEATURES_BRIEF = `Choose six to eight finishes and features best supported by the facts, those the facts clearly show first, and for each the icon a reader would read as that feature; where none suits it exactly, the one closest in subject. A feature is something a buyer would seek out on a spec sheet: never a room every home has, never beds, baths, square footage or price, and never the location: the places nearby belong to the neighborhood panel. Every row a different subject. Each icon, with the features it suits: ${ICON_GUIDE}.`;

const icon = select({ label: "Icon", from: ICON_OPTIONS });
// A feature's column is 208 wide: the title keeps one line, its description two.
const featureTitle = text.short({
  label: "Feature",
  cap: 26,
  source: fill.write({
    reads: [...PROPERTY, icon],
    brief: "The name of one entry in the finishes and features list on the brochure's inside middle panel, read at a glance: the feature this row presents, the one its icon was chosen to depict, as a spec sheet names it. A label of two to four words in Title Case, with no final period. The bare value alone, never a sentence.",
  }),
});

// The variant's default counts this list, not the property's units.
const units = list({
  source: facts.units,
  label: "Residences",
  when: ["few", "many"],
  item: (el) => {
    const unit = row({ label: "Unit", from: facts.units, source: el });
    const name = text.short({ label: "Residence", source: unit.label });
    return object({
      label: name,
      fields: {
        unit,
        name,
        beds: number({ label: "Beds", maxDigits: 4, source: unit.beds }),
        baths: number({ label: "Baths", decimals: true, maxDigits: 4, source: unit.baths }),
        sqft: number({ label: "Square feet", thousandsSep: true, maxDigits: 7, source: unit.sqft }),
      },
    });
  },
});

export const Middle = section(
  {
    key: "middle",
    label: "Inside middle",
    required: true,
    display: {
      // The banner's table past seven units, the table alone from two; the user may switch
      // any way. `single` leads, so a failed compute lands on the case every property can draw.
      variant: select({
        from: ["single", "few", "many"],
        source: compute({ reads: [units] }, (rows) => tableCase(rows?.length ?? 0)),
      }),
    },
    slots: {
      heading: text.short({ label: "Heading", cap: 50, source: compute(() => "Property overview") }),
      // Two lines of title at the most. The paragraph under it is the layout's room: three
      // lines over a table (`summary`), a long paragraph for one home (`description`). Two
      // slots, because one brief asking both lengths overran the table's three lines.
      title: text.medium({
        label: "Title",
        cap: 64,
        source: fill.write({
          reads: PROPERTY,
          brief: "The title at the head of the brochure's inside middle panel, read by a buyer or renter who has opened it: what the residences are, for a property of several, or the character of the home, for a single one. A line rather than a sentence, with no final period.",
        }),
      }),
      summary: text.long({
        label: "Summary",
        when: ["few", "many"],
        cap: 240,
        source: fill.write({
          reads: PROPERTY,
          brief: "The paragraph over the residences table on the brochure's inside middle panel, read by a buyer or renter who has opened it: what the residences have in common, their layout, access, kitchens and outdoor space.",
        }),
      }),
      description: text.long({
        label: "Description",
        when: "single",
        cap: 720,
        source: fill.write({
          reads: PROPERTY,
          brief: "The paragraph describing the home on the brochure's inside middle panel, under its title, read by a buyer or renter who has opened it: about seventy words on its layout, its finishes and how it lives, then its setting.",
        }),
      }),
      units,
      features: list({
        label: "Finishes & features",
        min: 4,
        max: 8,
        source: fill.pick({ reads: PROPERTY, brief: FEATURES_BRIEF }),
        item: object({
          label: featureTitle,
          fields: {
            icon,
            title: featureTitle,
            // The banner's table leaves no room for a feature's line; the other cases print it.
            description: text.medium({
              label: "Description",
              when: ["single", "few"],
              cap: 72,
              source: fill.write({
                reads: [...PROPERTY, icon],
                brief: "The line under a feature's name in the finishes and features list on the brochure's inside middle panel, read at a glance: one short sentence on what the feature named above it means at this property, in words other than that name.",
              }),
            }),
          },
        }),
      }),
      // The banner's words, worded by the QR's destination, then its printed link, so it
      // names the destination the back cover's code opens. It prints under the many case's table.
      banner: text.medium({ label: "Banner", when: "many", cap: 64, source: compute({ reads: [Back.slots.info.fields.link, facts.site_url] }, (link, site) => bannerText(link, site)) }),
      bannerHost: text.short({ label: "Banner link", when: "many", cap: 30, source: Back.slots.info.fields.linkLabel }),
    },
  },
  ({ slot, nav, variant }) => {
    const residences = bindItems(slot.units);
    const layout: TableLayout = tableLayout(variant, residences.length);
    const features = bindItems(slot.features);
    const rowCount = TABLE_ROWS[layout];
    const featureCount = FEATURE_ROWS[layout];
    return (
      <Section id={nav.selfAnchor} className="relative w-600 overflow-hidden bg-white text-ink [print-color-adjust:exact]">
        <div className="absolute inset-y-bleed inset-x-0">
          <div className={`absolute top-63 left-50 flex w-500 flex-col ${layout === "linked" ? "gap-15" : "gap-20"}`}>
            <Slot.Text slot={slot.heading} as="p" className="text-eyebrow leading-eyebrow tracking-eyebrow uppercase text-ink-muted" />
            <Slot.Text slot={slot.title} as="h2" className="text-title leading-title tracking-title" />
            {variant === "single" ? (
              <Slot.Text slot={slot.description} as="p" className="text-note leading-note text-ink-muted" />
            ) : (
              <Slot.Text slot={slot.summary} as="p" className="text-note leading-note text-ink-muted" />
            )}

            {/* The table: the name's column at 200, the three figures' at 100 each; no price,
                which changes after print. A longer name widens its column unwrapped, and the
                figure columns give the room. Rows past the layout's count stay mounted,
                hidden: the rest are at the link. */}
            {variant !== "single" ? (
              <Slot.List slot={slot.units} as="div" className="grid grid-cols-[minmax(max-content,2fr)_repeat(3,minmax(0,1fr))]">
                <div className="col-span-4 grid h-40 grid-cols-subgrid items-center border-b border-ink-rule text-eyebrow leading-eyebrow tracking-eyebrow uppercase text-ink-muted">
                  <span className="pr-10">Residence</span>
                  <span>Bed</span>
                  <span>Bath</span>
                  <span>Sq ft</span>
                </div>
                {residences.map((unit, index) => (
                  <Slot.Object
                    key={unit.index}
                    slot={unit}
                    as="div"
                    className={index < rowCount ? "col-span-4 grid min-h-40 grid-cols-subgrid items-center border-b border-ink-rule text-cell leading-cell tracking-cell" : "hidden"}
                  >
                    <Slot.Text slot={unit.name} as="span" className="pr-10 whitespace-nowrap" />
                    <Slot.Number slot={unit.beds} as="span" format={formatBeds} />
                    <Slot.Number slot={unit.baths} as="span" />
                    <Slot.Number slot={unit.sqft} as="span" />
                  </Slot.Object>
                ))}
              </Slot.List>
            ) : null}

            {/* The banner: the many case's alone, under its table. */}
            {variant === "many" ? (
              <div className="flex h-34 items-center justify-between gap-16 rounded-tile bg-beige px-10">
                <p className="text-place leading-place">
                  <Slot.Text slot={slot.banner} as="span" /> <Slot.Text slot={slot.bannerHost} as="span" className="font-medium" />
                </p>
                <ArrowIcon className="size-14 shrink-0" />
              </div>
            ) : null}
          </div>

          <div className="absolute bottom-50 left-50 flex w-500 flex-col gap-15">
            <p className="text-eyebrow leading-eyebrow tracking-eyebrow uppercase text-ink-muted">Finishes &amp; features</p>
            {/* Rows past the layout's count stay mounted, hidden. */}
            <Slot.List slot={slot.features} as="div" className="grid grid-cols-2 gap-15">
              {features.map((feature, index) => (
                <Slot.Object key={feature.index} slot={feature} as="div" className={index < featureCount ? "flex gap-10 border-t border-ink-rule pt-10" : "hidden"}>
                  <Slot.Select slot={feature.icon} as="span" className="flex size-24 shrink-0 items-center justify-center text-ink">
                    <FeatureGlyph icon={feature.icon.value} className="size-15" />
                  </Slot.Select>
                  <div className="min-w-0 flex-1">
                    <Slot.Text slot={feature.title} as="p" className="text-feature leading-feature tracking-feature" />
                    {variant !== "many" ? <Slot.Text slot={feature.description} as="p" className="text-copy leading-copy text-ink-dim" /> : null}
                  </div>
                </Slot.Object>
              ))}
              {features.length === 0 ? (
                <MediaPlaceholder icon={<FeatureGlyph icon="swatch-book" className="size-20" />} label="Features coming soon" className="concrete-image-frame col-span-2 h-160 text-ink-dim" />
              ) : null}
            </Slot.List>
          </div>
        </div>
      </Section>
    );
  },
);
