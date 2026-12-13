// The map slide: a live Mapbox map framed on the property, with three category cards
// under it. The pins are server-rendered markup the map island only places
// (./NeighborhoodMap.island.tsx), so a card's glyph and its pins are one component, and
// a card's names and the pins come from one `pois` field and cannot disagree.
import "./styles.css";

import { compute, facts, fill, list, number, object, poi, row, Section, section, select, Slot, text } from "@homepages/concrete";
import type { LucideIcon } from "lucide-react";
// Per-icon modules, not the `lucide-react` barrel: see ../../lucide-icons.d.ts.
import GraduationCap from "lucide-react/dist/esm/icons/graduation-cap.mjs";
import Heart from "lucide-react/dist/esm/icons/heart.mjs";
import House from "lucide-react/dist/esm/icons/house.mjs";
import TramFront from "lucide-react/dist/esm/icons/tram-front.mjs";

import { SlideFooter } from "@/components/SlideFooter";
import { SlideHeader } from "@/components/SlideHeader";
import { PROPERTY } from "@/fill-reads";
import { bandCity, bandName } from "@/lib/wordmark";
import type { Coord } from "./lib/map-anchors";
import { isMappable, isNamed } from "./lib/poi-rows";
import NeighborhoodMap from "./NeighborhoodMap.island";

// Three categories, fixed by the design: a card's label and glyph are constants, and each
// declares only what the fill reads and writes (its places and its line).
type Category = { key: "schools" | "transportation" | "healthcare"; label: string; icon: LucideIcon };

const CATEGORIES: readonly Category[] = [
  { key: "schools", label: "Schools", icon: GraduationCap },
  { key: "transportation", label: "Transportation", icon: TramFront },
  { key: "healthcare", label: "Healthcare", icon: Heart },
];

// Two places per category: six pins and the property is what the 904×560 frame reads
// cleanly at, and two names is what a card's middle holds. An `intent` names a kind of
// place, never a place; the search is already centred on the property.
const places = (label: string, placeholder: string, brief: string) =>
  list({
    label,
    placeholder,
    min: 0,
    max: 2,
    source: fill.find({
      reads: [facts.address, facts.uploads],
      requires: [facts.address.latitude, facts.address.longitude],
      brief,
    }),
    item: poi(),
  });

// The title's and the three lines' caps are the most the slide holds, all at their caps at
// once, until the map is down to half its 560 height; their own lengths are their briefs'.
const blurb = (label: string, brief: string) =>
  text.short({ label, cap: 109, source: fill.write({ reads: PROPERTY, brief }) });

// The primary contact, the first row in the user's order in Details. Hidden: a top-level
// row draws no marker to choose another with.
const agent = row({
  label: "Agent",
  hidden: true,
  from: facts.contacts,
  source: compute({ reads: [facts.contacts] }, (contacts) => contacts[0] ?? null),
});

// Two number slots because a {lat,lng} object maps to no slot type. Hidden: where
// the property is is no editorial choice, and a hidden slot needs no marker.
const map_center_lat = number({ decimals: true, source: facts.address.latitude, hidden: true, required: true, label: "Map center latitude" });
const map_center_lng = number({ decimals: true, source: facts.address.longitude, hidden: true, required: true, label: "Map center longitude" });

export const Neighborhood = section(
  {
    key: "neighborhood",
    label: "Neighborhood",
    required: true,
    display: {
      // A property that never geocoded would publish a blank frame over three cards, so
      // the slide hides. `visible` leads the cases so a failed compute leaves it shown.
      visibility: select({
        from: ["visible", "hidden"],
        source: compute({ reads: [map_center_lat, map_center_lng] }, (latitude, longitude) =>
          typeof latitude === "number" && typeof longitude === "number" ? "visible" : "hidden",
        ),
      }),
    },
    slots: {
      agent,
      name: text.short({ label: "Property name", required: true, cap: 35, source: compute({ reads: [facts.address], requires: [facts.address.street] }, bandName) }),
      city: text.short({ label: "City", required: true, cap: 22, source: compute({ reads: [facts.address.city], requires: [facts.address.city] }, bandCity) }),
      title: text.short({
        label: "Title",
        cap: 80,
        source: fill.write({
          reads: PROPERTY,
          brief: "The title over the neighborhood slide's map, telling the reader what it shows: the places around this home that its agent would point them to, in one short line of about six words with no final period.",
        }),
      }),
      schools: object({
        label: compute(() => "Schools"),
        fields: {
          pois: places(
            "Schools",
            "Search schools nearby…",
            "The schools a buyer with children would ask about — the assigned public schools first, then well-regarded independent ones within a short trip.",
          ),
          blurb: blurb(
            "Schools blurb",
            "The line on the schools card under the map, read by someone picturing daily life at this address: what schooling near here gives a family, as one short reassuring sentence of about nine words that names no particular place.",
          ),
        },
      }),
      transportation: object({
        label: compute(() => "Transportation"),
        fields: {
          pois: places(
            "Transportation",
            "Search transit stops nearby…",
            "The transit that makes this address commutable — rail and subway stations first, then major bus interchanges. Favor named stations a rider would recognize.",
          ),
          blurb: blurb(
            "Transportation blurb",
            "The line on the transportation card under the map, read by someone picturing daily life at this address: how getting around from here goes, as one short reassuring sentence of about nine words that names no particular place.",
          ),
        },
      }),
      healthcare: object({
        label: compute(() => "Healthcare"),
        fields: {
          pois: places(
            "Healthcare",
            "Search hospitals & clinics nearby…",
            "The care a resident would actually reach in a hurry — hospitals and urgent care first, then established neighborhood health centers.",
          ),
          blurb: blurb(
            "Healthcare blurb",
            "The line on the healthcare card under the map, read by someone picturing daily life at this address: how close care is, as one short reassuring sentence of about nine words that names no particular place.",
          ),
        },
      }),
      map_center_lat,
      map_center_lng,
      brand: text.short({ label: "Brand line", cap: 51, source: agent.org_name }),
    },
  },
  ({ slot, nav }) => {
    const lat = slot.map_center_lat.value;
    const lng = slot.map_center_lng.value;
    const center: Coord | null = lat !== null && lng !== null ? { lat, lng } : null;
    const pins = CATEGORIES.flatMap((category) => slot[category.key].pois.value.filter(isMappable).map((row) => ({ category, row })));

    return (
      <Section id={nav.selfAnchor} className="bg-ground text-ink flex-1 flex flex-col min-h-0">
        <SlideHeader name={slot.name} city={slot.city} />
        <div className="flex min-h-0 flex-1 flex-col px-gutter pt-[52px]">
          <Slot.Text slot={slot.title} as="h2" className="text-title font-medium leading-[1.08] tracking-[-1.6px]" />
          {/* The design's 904×560 map window, the slide's one give: it shrinks below 560
              when a two-line title or long place names need the room, and `mb-auto` takes
              any slack, pinning the cards to the bottom. The flat beige shows until the map
              draws, and the property's pin waits at the centre, where the fit puts it
              anyway. The place pins show once the island has placed them (`data-placed`). */}
          <div className="group/map relative mt-[42px] mb-auto min-h-0 max-h-[560px] w-full flex-1 overflow-hidden bg-beige-4" data-neighborhood-map>
            <NeighborhoodMap center={center} />
            {pins.map(({ category, row }) => {
              const Glyph = category.icon;
              return (
                <div
                  key={`${category.key}-${row.id}`}
                  className="invisible absolute z-[1] grid size-[62px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ground text-ink shadow-pin group-data-[placed=true]/map:visible"
                  data-map-lat={row.lat}
                  data-map-lng={row.lng}
                  aria-hidden="true"
                >
                  <Glyph className="size-[26px]" strokeWidth={1.5} />
                </div>
              );
            })}
            {center ? (
              <div className="absolute left-1/2 top-1/2 z-[2] grid size-[88px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ink text-ground shadow-pin" data-map-lat={center.lat} data-map-lng={center.lng} role="img" aria-label="Property location">
                <House className="size-[38px]" strokeWidth={1.5} aria-hidden />
              </div>
            ) : null}
            {/* Mapbox's attribution control is off (a control is dead weight on a still),
                so the credit its terms require is painted here, into the capture. */}
            <div className="absolute bottom-0 right-0 z-[3] bg-ground-dim px-[12px] py-[7px] text-[15px] tracking-[0.4px] text-ink-dim">© Mapbox © OpenStreetMap</div>
          </div>
          <div className="mt-[16px] grid flex-none grid-cols-3 gap-[14px]">
            {CATEGORIES.map((category) => {
              const card = slot[category.key];
              const Glyph = category.icon;
              return (
                <Slot.Object key={category.key} slot={card} as="div" className="flex min-h-[300px] flex-col bg-blue px-[26px] py-[28px]">
                  <div className="flex items-start justify-between gap-[10px]">
                    <div className="text-base">{category.label}</div>
                    <Glyph className="size-[26px] shrink-0" strokeWidth={1.5} aria-hidden />
                  </div>
                  {/* The editor has no per-place selection, so the list alone is marked. */}
                  <Slot.List slot={card.pois} as="ul" className="mt-[20px] flex flex-col gap-[6px]">
                    {card.pois.value.filter(isNamed).map((row) => (
                      <li key={row.id} className="text-[23px] leading-[1.3] text-ink-dim">
                        {row.name}
                      </li>
                    ))}
                  </Slot.List>
                  <div className="mt-auto">
                    <div className="mb-[12px] text-[30px] font-bold leading-none text-ink/34">&rdquo;</div>
                    <Slot.Text slot={card.blurb} as="p" className="text-[23px] leading-[1.4]" />
                  </div>
                </Slot.Object>
              );
            })}
          </div>
        </div>
        {/* The centre has no visible form; each renders `hidden` to stay coverable, even
            on a draft with no geocode. */}
        <Slot.Number slot={slot.map_center_lat} as="span" hidden />
        <Slot.Number slot={slot.map_center_lng} as="span" hidden />
        <SlideFooter label="Neighborhood" brand={slot.brand} />
      </Section>
    );
  },
);
