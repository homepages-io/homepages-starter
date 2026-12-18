import { bindItems, compute, facts, fill, list, number, object, poi, Section, section, select, Slot, text } from "@homepages/concrete";

import { Icon, ICON_OPTIONS } from "../../components/Icon";
import { PageFrame } from "../../components/PageFrame";
import { frameSlots } from "../../lib/frame-slots";
import { PAGE } from "../../lib/page";
import { PROPERTY } from "../../lib/reads";
import { inBoston } from "./lib/projects";
import { spotsOf } from "./lib/spots";
import { MAP_OPTIONS, MAPS, mapOf, TITLES, type Type, TYPES } from "./lib/types";
import LocationColumn from "./LocationColumn.island";
import LocationMap from "./LocationMap.island";

// Location: a map on the left, and on the right three
// figures, four talking points and the source line. What they are goes by the listing's type,
// five of them (./lib/types.ts): an office lease, a street
// retail lease, a retail center, industrial and flex, and an investment sale. The type is
// picked by the fill and may be switched; the map may be switched apart from it. The figures
// are read live (./lib/stats.ts), and a figure from the listing's own report takes the live
// one's place.
//
// The body is 960 x 684: the map x 0..588, the column x 622..960 (338 wide).

// The property's point: two number slots, since a {lat,lng} object maps to no slot type.
// Hidden, and hidden: the user moves the property by its address.
const lat = number({ decimals: true, source: facts.address.latitude, hidden: true, required: true, label: "Map center latitude" });
const lng = number({ decimals: true, source: facts.address.longitude, hidden: true, required: true, label: "Map center longitude" });

// Design-stage briefs throughout: worded properly once the pages are signed off.
const type = select({
  values: TYPES,
  source: fill.pick({
    reads: PROPERTY,
    brief:
      "The listing's type, by these rules in order. A sale whose likely buyer is an investor (apartments, a leased unit, a mixed-use building): investment. Industrial, flex, warehouse or storage space, for lease or sale: industrial. A retail center, a plaza, or a seasonal or destination market: center. A lease of upper-floor or office space: office; of street-level or retail space: retail. A sale to an owner who will use the space: the type of its use.",
  }),
});

// The map the fill picks, as a word the select below reads: a select outside a list is never
// filled, so the pick is written here and checked there.
const map_pick = text.short({
  label: "Map pick",
  hidden: true,
  cap: 12,
  source: fill.write({
    reads: PROPERTY,
    none: true,
    brief: `The one map that best answers the listing's biggest location doubt, as one of these words and nothing else: ${MAPS.join(", ")}. "The location is out of the way" or "how do people get here": times, or transit beside a station. "Is there enough business here": foot. "Is it busy enough": drive. "Is the area improving": built or growth. When the materials name no doubt, nothing.`,
  }),
});
const map = select({
  label: "Main map",
  values: MAP_OPTIONS,
  source: compute({ reads: [map_pick] }, (pick) => MAPS.find((m) => m === pick?.trim().toLowerCase()) ?? "auto"),
});

// One list a kind, each one place search. `facts.uploads` is read because a find
// takes the places the uploaded documents name only from a read of them. A find takes no
// count; the brief asks for one and `max` bounds it.
const nearby = (label: string, max: number, pick: string) =>
  list({
    label,
    max,
    source: fill.find({
      reads: [facts.address, facts.uploads],
      requires: [facts.address.latitude, facts.address.longitude],
      brief: `At most ${String(max)}: ${pick}`,
    }),
    item: poi({ placeholder: "Search nearby places…" }),
  });

const destinations = nearby("Places to drive to", 3, "the places people measure this address by, the first the nearest downtown, then the nearest business district and the airport.");
const neighbors = nearby(
  "Neighbors to call out",
  6,
  "well-known businesses on the property's block or a few minutes' walk away that bring people past the door. Never a business of the same kind as the space's lead tenant (no restaurant beside a restaurant space).",
);
const stations = nearby(
  "Stations",
  4,
  "the rapid-transit stations nearest the property, the nearest first — subway, light rail, commuter rail and bus rapid transit — even if they are a long walk away; each named as the station is, then a middle dot and its line (\"Broadway · Red Line\").",
);
const bus_stops = nearby("Bus stops", 5, "the bus stops nearest the property's front door, the nearest first, each named as the transit agency names it.");

/** A figure of the listing's own, from an uploaded report; blank, the live figure prints. */
const ownFigure = (n: number, which: string) =>
  object({
    label: compute(() => `Figure ${String(n)}, your own`),
    fields: {
      figure: text.short({ label: "Figure", cap: 10, source: fill.write({ reads: PROPERTY, none: true, brief: `Only from an uploaded data report (SitesUSA): ${which} Nothing when no report gives it.` }) }),
      caption: text.short({ label: "Caption", cap: 40, source: fill.write({ reads: PROPERTY, none: true, brief: `What that figure counts, with its year ("vehicles a day, 2025"). Nothing when no report gives it.` }) }),
    },
  });

/** The line over the talking points, naming the map the type draws; one a type, since a slot can't read its section's variant. */
const titleFor = (kind: Type) =>
  text.short({
    label: "Title",
    when: kind,
    cap: 48,
    source: compute({ reads: [map, facts.address] }, (picked, a) => TITLES[mapOf(kind, picked, inBoston(a?.city, a?.state))]),
  });

export const Location = section(
  {
    key: "location",
    label: "Location",
    display: {
      // A property with no point has no map and no figures: the page drops out. `visible`
      // leads, so a failed compute leaves it shown.
      visibility: select({
        values: ["visible", "hidden"],
        source: compute({ reads: [lat, lng] }, (la, ln) => (typeof la === "number" && typeof ln === "number" ? "visible" : "hidden")),
      }),
      variant: type,
    },
    slots: {
      ...frameSlots(),
      stat_1: ownFigure(1, "for a retail center, the vehicles a day; for a shop, the residents within a short walk."),
      stat_2: ownFigure(2, "for a retail center, the visits to the plaza; for a shop or a sale, the median household income."),
      stat_3: ownFigure(3, "for a retail center, the households within a 15-minute drive."),
      own_source: text.short({ label: "Your report's source line", cap: 60, source: fill.write({ reads: PROPERTY, none: true, brief: "The uploaded data report's name and date (\"SitesUSA, November 2026\"). Nothing when there is none." }) }),
      map,
      office_title: titleFor("office"),
      retail_title: titleFor("retail"),
      center_title: titleFor("center"),
      industrial_title: titleFor("industrial"),
      investment_title: titleFor("investment"),
      leads: list({
        label: "Highlights",
        max: 4,
        source: fill.write({
          reads: PROPERTY,
          brief:
            "Four talking points on the location, each a lead of one to three words: the owner's own location selling points first, then by the listing's type. Office: transit, food and drink for lunch, offices nearby, the young professional workforce. Street retail: enough residents, neighbors that bring traffic, transit, the lead use. Retail center: how the area has improved or what it lacks, traffic and visibility, parking. Industrial: space inside the city is rare, highway access, businesses nearby, parking and loading. Investment sale: in the path of development, transit that keeps tenants coming, the neighborhood, the growth area nearby. A sale to an owner-user adds how the area is changing.",
        }),
        item: (el) => {
          const lead = text.short({ label: "Highlight", cap: 28, source: el });
          return object({
            label: lead,
            fields: {
              lead,
              detail: text.medium({
                label: "Detail",
                cap: 110,
                source: fill.write({
                  reads: [...PROPERTY, el],
                  brief:
                    "One sentence under this talking point, from the materials only. Never a price; never a minute or a count the figures above print; never a competitor of the lead tenant; never a limit on the space's use; no superlative the materials don't make.",
                }),
              }),
              icon: select({ label: "Icon", values: ICON_OPTIONS, source: fill.pick({ reads: [el], brief: "The icon that fits this talking point." }) }),
            },
          });
        },
      }),
      destinations,
      neighbors,
      stations,
      bus_stops,
      map_pick,
      street: text.short({ label: "Street", hidden: true, source: facts.address.street }),
      city: text.short({ label: "City", hidden: true, source: compute({ reads: [facts.address] }, (a) => [a?.city, a?.state].filter(Boolean).join(", ")) }),
      lat,
      lng,
    },
  },
  ({ slot, nav, variant }) => {
    const center = slot.lat.value !== null && slot.lng.value !== null ? { lat: slot.lat.value, lng: slot.lng.value } : null;
    const spots = center
      ? spotsOf(center, { stations: slot.stations.value, bus_stops: slot.bus_stops.value, destinations: slot.destinations.value, neighbors: slot.neighbors.value })
      : [];
    const [city, state] = slot.city.value.split(", ");
    const boston = inBoston(city, state);
    const kind = mapOf(variant, slot.map.value, boston);
    // The pin repeats the property's name, the bar's "name · city" before its dot.
    const bar = slot.bar_property.value;
    const name = bar.includes(" · ") ? (bar.split(" · ")[0] ?? null) : null;
    const own = [slot.stat_1, slot.stat_2, slot.stat_3];

    return (
      <Section id={nav.selfAnchor} className={PAGE}>
        <PageFrame
          page="location"
          name="Location"
          property={<Slot.Text slot={slot.bar_property} as="span" selectable={false} />}
          brokerage={<Slot.Text slot={slot.brokerage} as="span" selectable={false} />}
        >
          <div className="absolute top-0 left-0 h-684 w-588 overflow-hidden bg-stone">
            <LocationMap type={variant} map={kind} center={center} name={name} spots={spots} />
          </div>

          <div className="absolute top-0 left-622 h-684 w-338">
            <div className="pointer-events-none absolute inset-0">
              <LocationColumn
                type={variant}
                map={kind}
                center={center}
                street={slot.street.value || null}
                boston={boston}
                spots={spots}
                own={own.map((o) => (o.figure.present ? { figure: o.figure.value, caption: o.caption.value } : null))}
                ownSource={slot.own_source.value}
              />
            </div>
            <div className="absolute top-120 left-0 flex w-338 flex-col">
              <Slot.Text slot={slot[`${variant}_title`]} as="p" className="type-eyebrow" />
              <Slot.List slot={slot.leads} as="ul" className="mt-12 flex flex-col border-t border-line">
                {bindItems(slot.leads).map((item) => (
                  <Slot.Object key={item.index} slot={item} as="li" className="grid grid-cols-[18px_1fr] gap-12 border-b border-line py-10">
                    <span className="pt-2 text-ink">
                      <Slot.Select slot={item.icon} as="span">
                        <Icon name={item.icon.value} className="size-16" />
                      </Slot.Select>
                    </span>
                    <div className="min-w-0">
                      <Slot.Text slot={item.lead} as="p" className="type-strong" />
                      <Slot.Text slot={item.detail} as="p" className="type-small text-mute" />
                    </div>
                  </Slot.Object>
                ))}
              </Slot.List>
            </div>
          </div>

          {/* The editor's markers for what the islands draw: they receive a copy of these
              values, so the markers live here. */}
          <div className="hidden">
            {own.map((o, i) => (
              <Slot.Object key={i} slot={o} as="div">
                <Slot.Text slot={o.figure} as="span" />
                <Slot.Text slot={o.caption} as="span" />
              </Slot.Object>
            ))}
            {TYPES.filter((k) => k !== variant).map((k) => (
              <Slot.Text key={k} slot={slot[`${k}_title`]} as="span" />
            ))}
            <Slot.Text slot={slot.own_source} as="span" />
            <Slot.Select slot={slot.map} as="span" />
            <Slot.Text slot={slot.map_pick} as="span" />
            <Slot.List slot={slot.destinations} as="div" />
            <Slot.List slot={slot.neighbors} as="div" />
            <Slot.List slot={slot.stations} as="div" />
            <Slot.List slot={slot.bus_stops} as="div" />
            <Slot.Text slot={slot.street} as="span" />
            <Slot.Text slot={slot.city} as="span" />
            <Slot.Number slot={slot.lat} as="span" />
            <Slot.Number slot={slot.lng} as="span" />
          </div>
        </PageFrame>
      </Section>
    );
  },
);
