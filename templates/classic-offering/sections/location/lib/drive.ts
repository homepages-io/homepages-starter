"use client";

// What the location page works out by car, for both its islands, all at 8 am on a weekday with
// Mapbox's predicted traffic: the drive to each destination, the zone 15 minutes reaches and
// what lives and trades inside it, and the first highway a driver meets.

import { sharedJson } from "../../../components/map/lib/fetch";
import { boxOf, type Coord, destination, inZone, M_PER_MILE, type Position, type ZoneGeometry, zoneVertices } from "../../../components/map/lib/geo";
import { MAPBOX_TOKEN } from "../../../components/map/lib/mapbox";
import { CENSUS_KEY, estimatesFor } from "../../trade-area/lib/census";
import type { Spot } from "./spots";

export const DRIVE_MIN = 15;

/** The next Tuesday at 8 am, as Mapbox takes it: the local time where the drive starts. */
function rushHour(): string {
  const d = new Date();
  do d.setDate(d.getDate() + 1);
  while (d.getDay() !== 2);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${String(d.getFullYear())}-${two(d.getMonth() + 1)}-${two(d.getDate())}T08:00`;
}

const ll = (p: Coord) => `${p.lng.toFixed(6)},${p.lat.toFixed(6)}`;

type Step = { ref?: string; duration: number };
type Directions = { code?: string; routes?: { duration: number; geometry?: { coordinates: Position[] }; legs?: { steps?: Step[] }[] }[] };

const directions = (from: Coord, to: Coord, extra: string) =>
  sharedJson<Directions>(`https://api.mapbox.com/directions/v5/mapbox/driving-traffic/${ll(from)};${ll(to)}?depart_at=${rushHour()}&${extra}&access_token=${MAPBOX_TOKEN}`);

const minutesOf = (seconds: number) => Math.max(1, Math.round(seconds / 60));

export type Drive = { spot: Spot; minutes: number; line: Position[] };

/** The drive to each destination, in the list's order; one Mapbox can't route is left out. */
export async function drivesTo(center: Coord, spots: readonly Spot[]): Promise<Drive[]> {
  const asked = spots.filter((s) => s.kind === "destinations");
  const all = await Promise.all(
    asked.map(async (spot): Promise<Drive | null> => {
      const body = await directions(center, spot, "overview=full&geometries=geojson").catch(() => null);
      const route = body?.routes?.[0];
      return route ? { spot, minutes: minutesOf(route.duration), line: route.geometry?.coordinates ?? [] } : null;
    }),
  );
  return all.filter((d): d is Drive => d !== null);
}

export type Highway = { name: string; minutes: number };

// Where a route is asked to: far enough that a driver would take the highway there.
const FAR_M = 15 * M_PER_MILE;
const BEARINGS = [0, 45, 90, 135, 180, 225, 270, 315] as const;

/** "I-93" from a step's "I 93 North; US 1"; a US route only when asked for. */
function highwayName(ref: string | undefined, us: boolean): string | null {
  const interstate = /\bI[ -]?(\d+)/.exec(ref ?? "")?.[1];
  if (interstate) return `I-${interstate}`;
  const route = us ? /\bUS[ -]?(\d+)/.exec(ref ?? "")?.[1] : undefined;
  return route ? `US-${route}` : null;
}

/**
 * The first highway on the way out of town: routes are asked for in eight directions and the
 * quickest to reach an interstate wins; with no interstate in reach, a US route. A direction
 * with no road (the sea) is skipped.
 */
export async function nearestHighway(center: Coord): Promise<Highway | null> {
  const bodies = await Promise.all(BEARINGS.map((b) => directions(center, destination(center, FAR_M, b), "steps=true&overview=false").catch(() => null)));
  for (const us of [false, true]) {
    let best: Highway | null = null;
    for (const body of bodies) {
      let seconds = 0;
      for (const step of body?.routes?.[0]?.legs?.[0]?.steps ?? []) {
        const name = highwayName(step.ref, us);
        if (name) {
          const minutes = minutesOf(seconds);
          if (minutes <= DRIVE_MIN * 2 && (!best || minutes < best.minutes)) best = { name, minutes };
          break;
        }
        seconds += step.duration;
      }
    }
    if (best) return best;
  }
  return null;
}

type Isochrone = { features?: { geometry?: ZoneGeometry }[] };

/** How far 15 minutes by car reaches. */
export async function driveZone(center: Coord): Promise<ZoneGeometry> {
  const body = await sharedJson<Isochrone>(
    `https://api.mapbox.com/isochrone/v1/mapbox/driving-traffic/${ll(center)}?contours_minutes=${String(DRIVE_MIN)}&polygons=true&denoise=1&generalize=120&depart_at=${rushHour()}&access_token=${MAPBOX_TOKEN}`,
  );
  const zone = body.features?.[0]?.geometry;
  if (!zone) throw new Error("no drive zone");
  return zone;
}

type Attributes = Record<string, string | number | null>;
type Features = { features?: { attributes?: Attributes }[] };

/** Rows of a TIGERweb layer whose own centre is inside the zone. */
async function inside(zone: ZoneGeometry, layer: string, fields: string, latField: string, lngField: string): Promise<Attributes[]> {
  const box = boxOf(zoneVertices(zone));
  if (!box) return [];
  const body = await sharedJson<Features>(
    `https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/${layer}/query?geometry=${box.map((v) => v.toFixed(5)).join(",")}&geometryType=esriGeometryEnvelope&inSR=4326` +
      `&spatialRel=esriSpatialRelIntersects&outFields=${fields}&returnGeometry=false&f=json`,
  );
  return (body.features ?? []).flatMap(({ attributes: a }) => (a && inZone({ lat: Number(a[latField]), lng: Number(a[lngField]) }, zone) ? [a] : []));
}

/** Households within the 15-minute drive: every block group whose centre is inside it. */
export async function householdsIn(zone: ZoneGeometry): Promise<number> {
  const rows = await inside(zone, "Tracts_Blocks/MapServer/1", "GEOID,STATE,COUNTY,CENTLAT,CENTLON", "CENTLAT", "CENTLON");
  const groups = rows.map((a) => ({ geoid: String(a.GEOID), state: String(a.STATE), county: String(a.COUNTY), miles: 0, areaM2: 0 }));
  if (groups.length === 0) throw new Error("no block groups");
  const estimates = await estimatesFor(groups);
  return groups.reduce((t, g) => t + (estimates.get(g.geoid)?.households ?? 0), 0);
}

export const CBP_YEAR = "2023";

/** Businesses within the 15-minute drive: every ZIP code whose centre is inside it. */
export async function businessesIn(zone: ZoneGeometry): Promise<number> {
  const rows = await inside(zone, "PUMA_TAD_TAZ_UGA_ZCTA/MapServer/1", "ZCTA5,INTPTLAT,INTPTLON", "INTPTLAT", "INTPTLON");
  const zips = rows.map((a) => String(a.ZCTA5));
  if (zips.length === 0) throw new Error("no ZIP codes");
  const [head, ...table] = await sharedJson<string[][]>(`https://api.census.gov/data/${CBP_YEAR}/cbp?get=ESTAB&for=zip%20code:${zips.join(",")}&NAICS2017=00&key=${CENSUS_KEY}`);
  const col = head?.indexOf("ESTAB") ?? -1;
  const total = table.reduce((t, r) => t + (Number(r[col]) || 0), 0);
  if (total === 0) throw new Error("no businesses");
  return total;
}
