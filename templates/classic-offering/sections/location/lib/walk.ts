// What the location page works out on foot, for both its islands: Mapbox's walk zones and the
// walk to the nearest station and bus stop, and how many people live inside each zone (2020
// Census blocks, counted where a block's centre is inside).

import { sharedJson, walkMinutes, walkSeconds, walkZones, type Zones } from "../../../components/map/lib/fetch";
import { type Coord, inZone } from "../../../components/map/lib/geo";
import { shortName, type Spot } from "./spots";

/** The transit figure holds only while the walk is one a person makes. */
export const WALKABLE_MIN = 15;

export type Walk = { kind: "stations" | "bus_stops"; name: string; minutes: number; spot: Spot };

/** The walk to each station and stop, nearest first; empty when Mapbox gave none in time. */
export async function transitWalks(center: Coord, spots: readonly Spot[]): Promise<Walk[]> {
  const asked = spots.filter((s) => s.kind === "stations" || s.kind === "bus_stops");
  const seconds = await walkSeconds(center, asked).catch((): (number | null)[] => []);
  return asked
    .flatMap((s, i): Walk[] => {
      const t = seconds[i];
      return t == null ? [] : [{ kind: s.kind === "stations" ? "stations" : "bus_stops", name: shortName(s.name), minutes: walkMinutes(t), spot: s }];
    })
    .sort((a, b) => a.minutes - b.minutes || a.spot.distance - b.spot.distance);
}

/** The nearest station a person would walk to, else the nearest stop, else null. */
export function nearestTransit(walks: readonly Walk[]): Walk | null {
  const near = walks.filter((w) => w.minutes <= WALKABLE_MIN);
  return near.find((w) => w.kind === "stations") ?? near[0] ?? null;
}

type Blocks = { features?: { attributes?: Record<string, string | number | null> }[] };
export type Block = Coord & { geoid: string; people: number };

const SERVICE = {
  2020: "https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/tigerWMS_Census2020/MapServer/10/query",
  2010: "https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/tigerWMS_Census2010/MapServer/18/query",
} as const;

/** Every Census block within `metres` of a point, with the people counted in it. */
export async function blocksAround(center: Coord, metres: number, year: keyof typeof SERVICE = 2020): Promise<Block[]> {
  const url =
    `${SERVICE[year]}?geometry=${center.lng.toFixed(6)},${center.lat.toFixed(6)}&geometryType=esriGeometryPoint&inSR=4326` +
    `&distance=${String(metres)}&units=esriSRUnit_Meter&spatialRel=esriSpatialRelIntersects&outFields=GEOID,POP100,CENTLAT,CENTLON&returnGeometry=false&f=json`;
  const body = await sharedJson<Blocks>(url);
  const blocks = (body.features ?? []).flatMap(({ attributes: a }): Block[] => {
    const at = { lat: Number(a?.CENTLAT), lng: Number(a?.CENTLON) };
    return a && Number.isFinite(at.lat) && Number.isFinite(at.lng) ? [{ ...at, geoid: String(a.GEOID), people: Number(a.POP100) || 0 }] : [];
  });
  if (blocks.length === 0) throw new Error("no blocks");
  return blocks;
}

// A 15-minute walk reaches about 1.3 km at most; every block that could touch it.
const WALK_REACH_M = 1_800;

export type OnFoot = { zones: Zones; people: Partial<Record<number, number>> };

/** The walk zones and the people living inside each; null when Mapbox gave no zones. */
export async function loadOnFoot(center: Coord): Promise<OnFoot | null> {
  const [zones, blocks] = await Promise.all([walkZones(center).catch(() => null), blocksAround(center, WALK_REACH_M).catch(() => null)]);
  if (!zones) return null;
  const people: OnFoot["people"] = {};
  for (const minutes of [5, 10, 15]) {
    const zone = zones[minutes];
    if (zone && blocks) people[minutes] = blocks.reduce((t, b) => (inZone(b, zone) ? t + b.people : t), 0);
  }
  return { zones, people };
}
