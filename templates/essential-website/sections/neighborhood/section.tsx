import "./styles.css";

import { compute, facts, fill, list, number, poi, Section, section, text } from "@homepages/concrete";

import { perksHeadline } from "./lib/perks-headline";
import NeighborhoodExplorer from "./NeighborhoodExplorer.island";
import NeighborhoodMap from "./NeighborhoodMap.island";

// One category of nearby places: a find around the home's coordinates. `max` is the
// editing ceiling; "at most 5" is the fill's target (a find takes no count).
const nearbyPlaces = (label: string, pick: string) =>
  list({
    label,
    max: 8,
    source: fill.find({
      reads: [facts.address, facts.uploads],
      requires: [facts.address.latitude, facts.address.longitude],
      brief: `At most 5: ${pick}`,
    }),
    item: poi({ placeholder: "Search a point of interest…" }),
  });

// The neighborhood map and its category panel. The five categories are top-level lists;
// the home pin and the map's centre read the hidden `property_latitude` /
// `property_longitude` slots, which the editor hides.
export const Neighborhood = section(
  {
    key: "neighborhood",
    label: "Neighborhood",
    slots: {
      section_title: text.medium({
        label: "Section title",
        cap: 90,
        source: compute(() => "Everything within reach"),
      }),
      headline: text.medium({
        label: "Headline",
        cap: 90,
        source: compute({ reads: [facts.address.city, facts.address.state] }, (city, state) =>
          perksHeadline(city, state),
        ),
      }),
      // The home pin's position, from the property's own geocode. Hidden, so the editor
      // hides them: the property location is not edited from this section.
      property_latitude: number({
        label: "Property latitude",
        required: true,
        hidden: true,
        source: facts.address.latitude,
        decimals: true,
      }),
      property_longitude: number({
        label: "Property longitude",
        required: true,
        hidden: true,
        source: facts.address.longitude,
        decimals: true,
      }),
      cafes_restaurants: nearbyPlaces(
        "Cafes and restaurants",
        "Standout restaurants and cafes near the property that a resident would return to, favoring useful independent options over chains.",
      ),
      parks: nearbyPlaces(
        "Parks",
        "Useful parks and public green spaces near the property, favoring places residents can visit regularly.",
      ),
      arts_culture: nearbyPlaces(
        "Arts and culture",
        "Museums and theaters near the property that a resident would return to, favoring established venues.",
      ),
      shopping: nearbyPlaces(
        "Shopping",
        "Practical retail, grocery, and shopping destinations near the property that are useful to residents.",
      ),
      public_transportation: nearbyPlaces(
        "Public transportation",
        "Transit stations near the property that are useful for everyday travel, stations a rider would recognize over single bus stops.",
      ),
    },
  },
  ({ slot, nav }) => {
    // The explorer renders the map's host element; the map island mounts Mapbox into it by id.
    const mapHostId = `${nav.selfAnchor}-neighborhood-map`;

    return (
      <Section id={nav.selfAnchor} className="scroll-mt-17 overflow-hidden bg-background text-ink bp390:scroll-mt-17.5 bp1440:scroll-mt-20">
        <div className="px-3 pb-12 bp390:!px-4 md:px-5 lg:px-4 lg:pb-20 bp1440:!px-5 bp1440:!pb-[6.25rem] bp1920:!pb-[9.375rem]">
          <NeighborhoodExplorer bindings={slot} sectionId={nav.selfAnchor} mapHostId={mapHostId} />
        </div>
        <NeighborhoodMap bindings={slot} sectionId={nav.selfAnchor} mapHostId={mapHostId} />
      </Section>
    );
  },
);
