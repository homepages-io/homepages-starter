import "./styles.css";

import { bindItems, compute, facts, fill, image, list, number, object, poi, row, Section, section, select, Slot, text } from "@homepages/concrete";

import { ArrowIcon } from "@/components/icons";
import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { PROPERTY } from "@/fill-reads";
import { Back } from "../back/section";
import { bannerText } from "../middle/lib/table-layout";
import { Middle } from "../middle/section";
import { MapGlyph, PlanGlyph } from "./components/icons";
import { PlaceList } from "./components/PlaceList";
import { UnitPlans } from "./components/UnitPlans";
import { drawnPlans, floorLabel, placeLimit, planBox, type PlansLayout, plansLayout, rightCase } from "./lib/plan-layout";
import { isMappable, placeNumber } from "./lib/poi-rows";
import type { MapFrame } from "./PlacesMap.island";
import PlacesMap from "./PlacesMap.island";

// The inside right panel, three cases with their own fields (`lib/plan-layout.ts`): the
// neighbourhood map over a few places as cards or over many as rows, or the floor plans page.
// The case starts from the units' plans and the places found, and the user may switch. On the
// plans page the render derives the layout from the unit count alone: one unit's name and
// specs over its plans, or a row per unit, either above the banner. Positions are design px.

const MAP_CASES = ["few-places", "many-places"] as const;

// A find is one search, so a spread of places is one list per kind, each brief naming its
// kind: six lists of two fill the twelve rows. A kind the area lacks stays empty. A find
// takes the places the uploaded documents name only from a read of them.
const nearbyPlaces = (label: string, brief: string) =>
  list({
    label,
    when: MAP_CASES,
    max: 2,
    source: fill.find({
      reads: [facts.address, facts.uploads],
      requires: [facts.address.latitude, facts.address.longitude],
      brief,
    }),
    item: poi({ placeholder: "Search nearby places…" }),
  });

const cafes = nearbyPlaces("Cafés", "Cafés a buyer would want close by: the closest and most attractive. Favor local places over chains.");
const restaurants = nearbyPlaces("Restaurants", "Restaurants a buyer would want close by: the closest and most attractive. Favor local places over chains.");
const parks = nearbyPlaces("Parks", "Parks a buyer would want close by: the closest and most attractive.");
const shops = nearbyPlaces("Shops", "Grocery stores for a buyer's everyday needs: the closest and most useful. Favor local places over chains.");
const transit = nearbyPlaces("Transit", "Transit stations a buyer would use: the closest and most useful, stations a rider would recognize over single bus stops.");
const culture = nearbyPlaces("Arts & culture", "Museums and theaters a buyer would want close by: the closest and most attractive.");

// The variant's default counts this list's plans, not the property's.
const units = list({
  source: facts.units,
  label: "Floor plans",
  when: "floor-plans",
  item: (el) => {
    const unit = row({ label: "Unit", from: facts.units, source: el });
    // A single home's one unit often has no label: its street heads its specs instead.
    const name = text.short({ label: "Residence", source: compute({ reads: [unit.label, facts.address.street] }, (label, street) => label ?? street) });
    return object({
      label: name,
      fields: {
        unit,
        name,
        // The building floor the unit sits on, worded for its pill; a row draws it.
        floor: text.short({ label: "Floor", source: compute({ reads: [unit.floor] }, (floor) => floorLabel(floor)) }),
        sqft: number({ label: "Square feet", thousandsSep: true, maxDigits: 7, source: unit.sqft }),
        beds: number({ label: "Beds", maxDigits: 4, source: unit.beds }),
        baths: number({ label: "Baths", decimals: true, maxDigits: 4, source: unit.baths }),
        parking: number({ label: "Parking", maxDigits: 3, source: unit.parking }),
        plans: list({
          label: "Floor plans",
          source: unit.floor_plans,
          item: (entry) => {
            const plan = row({ label: "Plan", from: unit.floor_plans, source: entry, hidden: true });
            return object({ fields: { plan, image: image({ label: "Floor plan", source: plan.image }) } });
          },
        }),
      },
    });
  },
});

/** The units list's box: the one unit from its specs to the plans' foot, or the rows from under the title. */
const UNITS_BOX: Readonly<Record<PlansLayout, string>> = {
  unit: "absolute top-143 left-50 h-637 w-500",
  units: "absolute top-150 left-50 flex w-500 flex-col gap-15",
};

/** The plans' null state, in the box the plans would fill. */
const PLANS_PLACEHOLDER: Readonly<Record<PlansLayout, string>> = {
  unit: "absolute top-143 left-50 h-637 w-500",
  units: "absolute top-150 left-50 h-630 w-500",
};

export const Right = section(
  {
    key: "right",
    label: "Inside right",
    required: true,
    display: {
      // Starts from the units' plans and the places found; the user may switch to any case.
      // `few-places` leads, so a failed compute lands on the case every property can draw.
      variant: select({
        from: ["few-places", "many-places", "floor-plans"],
        source: compute({ reads: [units, cafes, restaurants, parks, shops, transit, culture] }, (rows, ...found) =>
          rightCase(
            (rows ?? []).some((unit) => (unit.plans?.length ?? 0) > 0),
            found.reduce((count, kind) => count + (kind?.length ?? 0), 0),
          ),
        ),
      }),
    },
    slots: {
      // Every text's cap is the most the panel holds before something breaks; a one-line
      // text's is the most its line holds.
      plansTitle: text.short({ label: "Plans title", when: "floor-plans", cap: 12, source: compute(() => "Floor plans") }),
      // The site note beside the plans title: its lead, worded as the middle banner is, then
      // the QR's own printed link, so it follows the destination the back cover's code opens.
      noteLead: text.medium({ label: "Note", when: "floor-plans", cap: 60, source: compute({ reads: [Back.slots.info.fields.link, facts.site_url] }, (link, site) => bannerText(link, site)) }),
      noteHost: text.short({ label: "Note link", when: "floor-plans", cap: 30, source: Back.slots.info.fields.linkLabel }),
      heading: text.short({ label: "Heading", when: MAP_CASES, cap: 50, source: compute(() => "The neighborhood") }),
      // Two lines over the place rows, which stand at a fixed height under it.
      title: text.medium({
        label: "Title",
        when: MAP_CASES,
        cap: 54,
        source: fill.write({
          reads: PROPERTY,
          brief: "The title of the neighborhood panel under the map, on the brochure's inside right panel, read by a buyer or renter: where the property sits, named by the places a local would know it between or beside. A short line rather than a sentence, with no final period.",
        }),
      }),
      units,
      cafes,
      restaurants,
      parks,
      shops,
      transit,
      culture,
      // Printed at the plans page's foot, mirroring the middle panel's.
      banner: text.medium({ label: "Banner", when: "floor-plans", cap: 64, source: Middle.slots.banner }),
      bannerHost: text.short({ label: "Banner link", when: "floor-plans", cap: 30, source: Middle.slots.bannerHost }),
      // Two number slots because a {lat,lng} object maps to no slot type. Both resolve null
      // on an ungeocoded draft, which draws the map's null state.
      mapCenterLat: number({ decimals: true, source: facts.address.latitude, hidden: true, required: true, label: "Map center latitude" }),
      mapCenterLng: number({ decimals: true, source: facts.address.longitude, hidden: true, required: true, label: "Map center longitude" }),
    },
  },
  ({ slot, nav, variant }) => {
    const withMap = variant === "few-places" || variant === "many-places";
    const asCards = variant === "few-places";

    const placeLists = [slot.cafes, slot.restaurants, slot.parks, slot.shops, slot.transit, slot.culture];
    const found = placeLists.flatMap((placeList) => bindItems(placeList));
    const shown = withMap ? placeLimit(variant) : 0;
    const lat = slot.mapCenterLat.value;
    const lng = slot.mapCenterLng.value;
    const mapFrame: MapFrame = {
      center: lat !== null && lng !== null ? { lat, lng } : null,
      places: found.slice(0, shown).flatMap((place, index) => (isMappable(place.value) ? [{ lat: place.value.lat, lng: place.value.lng, number: placeNumber(index) }] : [])),
    };

    const residences = bindItems(slot.units);
    const layout = plansLayout(residences.length);
    const plansPerUnit = residences.map((unit) => bindItems(unit.plans).length);
    const drawn = drawnPlans(layout, plansPerUnit);
    const drawnUnits = new Set(drawn.map((entry) => entry.unit)).size;
    const box = planBox(layout, layout === "units" ? drawnUnits : drawn.length);
    const boxRatio = box.width > 0 ? box.height / box.width : 1;

    const overview = (
      <div className="flex flex-col gap-20">
        <Slot.Text slot={slot.heading} as="p" className="text-eyebrow leading-eyebrow tracking-eyebrow uppercase text-ink-muted" />
        <Slot.Text slot={slot.title} as="h2" className="text-title leading-title tracking-title" />
      </div>
    );

    return (
      <Section id={nav.selfAnchor} className="relative w-612.5 overflow-hidden bg-white text-ink [print-color-adjust:exact]">
        <div className="absolute inset-y-bleed left-0 right-bleed">
          {/* Each case draws its own slots only. */}
          {withMap ? (
            <>
              {/* The map runs into the bleed on the top and both sides; the section clips the inner one at the fold. */}
              <div className="absolute -inset-x-bleed -top-bleed h-462.5 overflow-hidden bg-ground">
                {mapFrame.center ? null : <MediaPlaceholder icon={<MapGlyph className="size-20" />} label="Map coming soon" className="concrete-image-frame absolute inset-0 text-ink-dim" />}
                <PlacesMap frame={mapFrame} />
              </div>

              {/* Both cases hang the overview and its places from the map's foot: the rows 30
                  under a two-line title (the design's 634), the cards 25 under it. */}
              {asCards ? (
                <>
                  {/* The beige ground under the cards, to the bleed on three sides. */}
                  <div className="absolute -inset-x-bleed top-450 -bottom-bleed bg-beige-mist" />
                  <div className="absolute top-479 left-50 flex w-500 flex-col gap-25">
                    {overview}
                    <PlaceList lists={placeLists} asCards shown={shown} className="" />
                  </div>
                </>
              ) : (
                <>
                  <div className="absolute top-479 left-50 w-500">{overview}</div>
                  <PlaceList lists={placeLists} asCards={false} shown={shown} className="absolute top-634 left-50 w-500" />
                </>
              )}
            </>
          ) : (
            <>
              <div className="absolute top-50 left-50 w-195">
                <Slot.Text slot={slot.plansTitle} as="h2" className="text-title leading-title tracking-title" />
              </div>
              {/* The note hugs its lead, one line, and stands flush on the column's 550 edge, the
                  link on its own line under it, never broken. A link longer than the lead widens
                  the note toward the title: the 295 to the title holds about 47 characters. */}
              <p className="absolute top-54 right-50 w-max max-w-295 text-copy leading-copy">
                <Slot.Text slot={slot.noteLead} as="span" className="block whitespace-nowrap" />
                <Slot.Text slot={slot.noteHost} as="span" className="block whitespace-nowrap font-medium" />
              </p>

              {/* With no plan to draw, the page draws its null state where the plans would sit. */}
              <Slot.List slot={slot.units} as="div" className={drawn.length > 0 ? UNITS_BOX[layout] : "absolute h-0 w-0 overflow-hidden"}>
                {residences.map((unit, index) => (
                  <UnitPlans
                    key={unit.index}
                    unit={unit}
                    layout={layout}
                    plans={drawn.filter((entry) => entry.unit === index).map((entry) => entry.plan)}
                    drawnUnits={drawnUnits}
                    boxRatio={boxRatio}
                  />
                ))}
              </Slot.List>
              {drawn.length > 0 ? null : (
                <MediaPlaceholder icon={<PlanGlyph className="size-20" />} label="Floor plans coming soon" className={`concrete-image-frame pointer-events-none ${PLANS_PLACEHOLDER[layout]}`} />
              )}

              <div className="absolute bottom-50 left-50 flex w-500 items-center justify-between gap-16 rounded-tile bg-beige p-10">
                <p className="text-place leading-place">
                  <Slot.Text slot={slot.banner} as="span" /> <Slot.Text slot={slot.bannerHost} as="span" className="font-medium" />
                </p>
                <ArrowIcon className="size-14 shrink-0" />
              </div>
            </>
          )}
        </div>

        {/* The derived centre has no visible form; each renders `hidden` to stay coverable. */}
        <Slot.Number slot={slot.mapCenterLat} as="span" hidden />
        <Slot.Number slot={slot.mapCenterLng} as="span" hidden />
      </Section>
    );
  },
);
