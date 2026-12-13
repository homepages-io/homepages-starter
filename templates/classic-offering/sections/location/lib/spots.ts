// The places the location page maps and times, as its two islands receive them: each found
// place with its kind, flattened from the section's lists. DOM-free.

import type { PoiValue } from "@homepages/concrete";

import { type Coord, metresBetween } from "../../../components/map/lib/geo";

export const KINDS = ["stations", "bus_stops", "destinations", "neighbors"] as const;
export type Kind = (typeof KINDS)[number];

/** One mapped place: its key across every list, its kind, where it is, how far. */
export type Spot = Coord & { key: string; kind: Kind; name: string; distance: number };

/** A row the page can map: named, with a finite pair. */
type Mappable = PoiValue & Coord & { name: string };

/** Whether a row can be mapped: named, with a finite pair (a cleared or bad row reaches here). */
function mappable(row: PoiValue): row is Mappable {
  return row.name !== null && row.name !== "" && Number.isFinite(row.lat) && Number.isFinite(row.lng);
}

/** Every mappable place, kind by kind, each list in its own order. */
export function spotsOf(center: Coord, lists: Record<Kind, readonly PoiValue[]>): Spot[] {
  return KINDS.flatMap((kind) =>
    lists[kind].filter(mappable).map((row, index) => ({
      key: `${kind}:${row.id ?? String(index)}`,
      kind,
      name: row.name,
      lat: row.lat,
      lng: row.lng,
      // The row's own distance is the straight line, captured when it was found; the
      // property may have moved since, so it is measured again here.
      distance: metresBetween(center, row),
    })),
  );
}

/** A place's name as a map tag opens with it: "Seaport" for "the Seaport". */
export function tagName(name: string): string {
  const bare = name.replace(/^the /i, "");
  return bare.charAt(0).toUpperCase() + bare.slice(1);
}

/** A station's own name, without the line it gives after a middle dot. */
export function shortName(name: string): string {
  return name.split(" · ")[0] ?? name;
}
