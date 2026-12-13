"use client";

// The location page's three figures and its source line, by type. A figure whose data never
// came is left out, never drawn empty, and a spare takes its place where the definitions name
// one (no station or stop in a 15-minute walk: the drive to the highway).

import { settled } from "../../../components/map/lib/fetch";
import type { Coord } from "../../../components/map/lib/geo";
import { count, readMonth, type Stat } from "../../../components/map/Panel";
import { ACS_SPAN } from "../../trade-area/lib/census";
import { businessesIn, CBP_YEAR, drivesTo, driveZone, householdsIn, nearestHighway } from "./drive";
import { medianIncome } from "./income";
import { loadPipeline } from "./projects";
import type { Spot } from "./spots";
import { trafficOn, trafficSource } from "./traffic";
import type { MapKind, Type } from "./types";
import { loadOnFoot, nearestTransit, transitWalks } from "./walk";

/** A figure the author's own report gives, in its place in the row; blank, the live one prints. */
export type Own = { figure: string; caption: string };
export type Input = { type: Type; map: MapKind; center: Coord; street: string | null; boston: boolean; spots: readonly Spot[]; own: readonly (Own | null)[]; ownSource: string };
export type Column = { stats: Stat[]; sources: string[] };

/** A live figure and the words its source line needs. */
type Live = Stat & { source: string };

const DRIVES = `Drive times: Mapbox, 8 am on a weekday, predicted traffic, ${readMonth()}.`;
const WALKS = `Walk times: Mapbox, ${readMonth()}.`;
const CENSUS_2020 = "Residents: U.S. Census Bureau, 2020 Census blocks.";

/** The place's name in a caption: "to the Seaport", "to Logan Airport". */
const toPlace = (name: string) => `to ${name}`;

async function drives({ center, spots }: Input, most: number): Promise<Live[]> {
  return (await drivesTo(center, spots)).slice(0, most).map((d) => ({ figure: `${String(d.minutes)} min`, caption: toPlace(d.spot.name), source: DRIVES }));
}

async function highway({ center }: Input): Promise<Live[]> {
  const h = await settled(nearestHighway(center));
  return h ? [{ figure: `${String(h.minutes)} min`, caption: `drive to ${h.name}`, source: DRIVES }] : [];
}

/** The walk to the nearest station or stop; none in a 15-minute walk, the drive to the highway. */
async function transit(input: Input): Promise<Live[]> {
  const near = nearestTransit(await transitWalks(input.center, input.spots));
  if (!near) return highway(input);
  return [{ figure: `${String(near.minutes)} min`, caption: near.kind === "stations" ? `walk to ${near.name} station` : "walk to the nearest bus stop", source: WALKS }];
}

async function income({ center }: Input): Promise<Live[]> {
  const i = await settled(medianIncome(center));
  return i
    ? [{ figure: i.figure, caption: `median household income, ${i.miles === 0.5 ? "½" : String(i.miles)} mile`, source: `Income: U.S. Census Bureau, ACS ${ACS_SPAN}, by block group.` }]
    : [];
}

async function residents({ center }: Input): Promise<Live[]> {
  const people = (await settled(loadOnFoot(center)))?.people[10];
  return people ? [{ figure: count(people), caption: "residents within a 10-minute walk", source: CENSUS_2020 }] : [];
}

async function traffic({ center, street }: Input): Promise<Live[]> {
  const t = await settled(trafficOn(center, street));
  return t ? [{ figure: count(t.vehicles), caption: `vehicles a day (${t.when})`, source: trafficSource(t) }] : [];
}

async function households({ center }: Input): Promise<Live[]> {
  const zone = await settled(driveZone(center));
  const n = zone ? await settled(householdsIn(zone)) : null;
  return n ? [{ figure: count(n), caption: "households within a 15-minute drive", source: `Households: U.S. Census Bureau, ACS ${ACS_SPAN}. ${DRIVES}` }] : [];
}

async function businesses({ center }: Input): Promise<Live[]> {
  const zone = await settled(driveZone(center));
  const n = zone ? await settled(businessesIn(zone)) : null;
  return n ? [{ figure: count(n), caption: "businesses within a 15-minute drive", source: `Businesses: U.S. Census Bureau, County Business Patterns ${CBP_YEAR}, ZIP codes centred in the drive zone.` }] : [];
}

async function homesComing({ center, boston, map }: Input): Promise<Live[]> {
  // Asked for only with its map, so a page switched to another map needs nothing of the City.
  const p = boston && map === "built" ? await settled(loadPipeline(center)) : null;
  if (!p || p.projects.length === 0) return [];
  const homes = p.projects.reduce((t, x) => t + x.homes, 0);
  const source = `Development: Boston Planning Department large projects not yet complete, data.boston.gov, ${readMonth()}.`;
  return [
    homes > 0
      ? { figure: count(homes), caption: `new homes planned ${p.reach.phrase}`, source }
      : { figure: count(p.projects.length), caption: `large projects ${p.reach.phrase}`, source },
  ];
}

/** Under this many people in a 10-minute walk, the customers come by car. */
const FEW_RESIDENTS = 1_000;

/** Each type's three figures, place by place; an empty place has no figure of its own. */
const FIGURES: Record<Type, (input: Input) => Promise<Live[][]>> = {
  // Too few places to drive to: the walk to transit, then the highway, fill the row.
  office: async (i) => {
    const places = await drives(i, 3);
    if (places.length >= 3) return places.map((p) => [p]);
    const near = await transit(i);
    const spare = [...near, ...(near.some((n) => n.caption.startsWith("drive to")) ? [] : await highway(i))];
    return [...places, ...spare].map((p) => [p]);
  },
  retail: async (i) => {
    const [foot, money, reach] = await Promise.all([residents(i), income(i), transit(i)]);
    const few = !foot[0] || Number(foot[0].figure.replace(/,/g, "")) < FEW_RESIDENTS;
    const first = few ? await traffic(i) : foot;
    return [first, money, reach];
  },
  // The visits to the plaza come only from the listing's own report.
  center: async (i) => {
    const [cars, homes] = await Promise.all([traffic(i), households(i)]);
    return [cars, [], homes];
  },
  industrial: (i) => Promise.all([highway(i), drives(i, 1), businesses(i)]),
  investment: (i) => Promise.all([homesComing(i), income(i), transit(i)]),
};

/** What the map itself drew, for the source line. */
const MAP_SOURCE: Partial<Record<MapKind, string>> = {
  times: DRIVES,
  foot: `${CENSUS_2020} Walk zones: Mapbox, ${readMonth()}.`,
  drive: DRIVES,
  built: `Development: Boston Planning Department large projects not yet complete, data.boston.gov, ${readMonth()}.`,
  growth: "Residents: U.S. Census Bureau, 2010 and 2020 Census blocks.",
  transit: WALKS,
};

/** The map's own source: with the City's records out of reach, growth was drawn in its place. */
async function mapSource({ map, center, boston }: Input): Promise<string> {
  const built = map === "built" && boston ? await settled(loadPipeline(center)) : null;
  const drew: MapKind = map === "built" && !built?.projects.length ? "growth" : map;
  return MAP_SOURCE[drew] ?? "";
}

const said = (o: Own | null | undefined): o is Own => Boolean(o && o.figure.trim() !== "");

/**
 * The column: the author's own figures first where one is given (a report's numbers win over
 * the live ones, place for place), and every source said once.
 */
export async function loadColumn(input: Input): Promise<Column> {
  const [figures, drew] = await Promise.all([FIGURES[input.type](input), mapSource(input)]);
  const row: (Live | null)[] = [0, 1, 2].map((i) => {
    const own = input.own[i];
    return said(own) ? { figure: own.figure, caption: own.caption, source: input.ownSource.replace(/([^.])$/, "$1.") } : (figures[i]?.[0] ?? null);
  });
  const stats = row.filter((s): s is Live => s !== null);
  const sources = [...new Set([...stats.map((s) => s.source), drew].filter((s) => s !== ""))];
  // "Drive times…" and "Residents…" may be said twice over, once inside a longer line.
  return { stats, sources: sources.filter((s) => !sources.some((other) => other !== s && other.includes(s))) };
}
