"use client";

// What each of the location page's maps draws. A plan is made before the map is: its camera
// comes from the data, so the marks land in the first painted frame and never move.

import type { GeoJSONSourceSpecification, Map as MapboxMap } from "mapbox-gl";

import { walkZones, type Zones } from "../../../components/map/lib/fetch";
import { boxOf, circleRing, type Coord, type Position, type ZoneGeometry, zoneVertices } from "../../../components/map/lib/geo";
import { count } from "../../../components/map/Panel";
import { type Camera, tokenColor } from "../../../components/map/lib/print-map";
import type { TagRequest } from "../../../components/map/lib/tags";
import type { ZoneTagRequest } from "../../../components/map/lib/zone-tags";
import { businessesIn, drivesTo, driveZone, householdsIn } from "./drive";
import { GROWTH_REACH_M, GROWTH_RING_M, loadGrowth } from "./growth";
import { loadPipeline, type Project, STATUSES } from "./projects";
import { shortName, type Spot, tagName } from "./spots";
import type { MapKind, Type } from "./types";
import { loadOnFoot, transitWalks } from "./walk";

export type PlanInput = { type: Type; map: MapKind; center: Coord; spots: readonly Spot[] };

/** A place to name: where it is, and how far from its dot's centre the name sits. */
export type NamedPlace = Coord & Omit<TagRequest, "x" | "y">;
export type Dot = Coord & { tone: string; r: number; opacity?: number };
type Data = NonNullable<GeoJSONSourceSpecification["data"]>;

export type Plan = {
  camera: Camera;
  zoneTags: ZoneTagRequest[];
  places: NamedPlace[];
  dots: Dot[];
  /** A close-up of the block in a corner, for a map drawn too far out to show it, and what it keeps off. */
  inset: Position[] | null;
  legend: { head: string; rows: { label: string; swatch: string }[] } | null;
  /** The map's own layers, added under the dots. */
  paint: (map: MapboxMap, canvas: Element) => void;
};

const FIT_PADDING = 44;
const MAX_ZOOM = 16;

function framed(center: Coord, points: readonly Position[], padding = FIT_PADDING): Camera {
  const box = boxOf([[center.lng, center.lat], ...points]);
  if (!box || points.length === 0) return { center: [center.lng, center.lat], zoom: 15 };
  return { bounds: box, padding, maxZoom: MAX_ZOOM };
}

const shape = (geometry: unknown): Data => ({ type: "Feature", properties: {}, geometry }) as Data;

/** A zone's fill and its dashed outline. */
function zoneLayers(map: MapboxMap, canvas: Element, id: string, zone: ZoneGeometry, opacity: number): void {
  const ink = tokenColor(canvas, "ink");
  map.addSource(id, { type: "geojson", data: shape(zone) });
  map.addLayer({ id: `${id}-fill`, type: "fill", source: id, paint: { "fill-color": ink, "fill-opacity": opacity } });
  map.addLayer({ id: `${id}-line`, type: "line", source: id, paint: { "line-color": ink, "line-width": 1.5, "line-dasharray": [3, 2] } });
}

function walkZoneLayers(map: MapboxMap, canvas: Element, zones: Zones | null, minutes: readonly number[]): void {
  for (const m of minutes) {
    const zone = zones?.[m];
    if (zone) zoneLayers(map, canvas, `walk-${String(m)}`, zone, m === 5 ? 0.1 : 0.05);
  }
}

// ── Time to places ───────────────────────────────────────────────────────────────────

async function timesPlan({ center, spots }: PlanInput): Promise<Plan | null> {
  const drives = await drivesTo(center, spots);
  if (drives.length === 0) return null;
  return {
    camera: framed(center, drives.flatMap((d): Position[] => [...d.line, [d.spot.lng, d.spot.lat]]), 72),
    zoneTags: [],
    places: drives.map((d) => ({ key: d.spot.key, lat: d.spot.lat, lng: d.spot.lng, text: `${tagName(d.spot.name)} · ${String(d.minutes)} min` })),
    dots: drives.map((d) => ({ lat: d.spot.lat, lng: d.spot.lng, tone: "ink", r: 6 })),
    inset: drives.flatMap((d) => d.line),
    legend: null,
    paint: (map, canvas) => {
      const features = drives.map((d) => ({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: d.line } }));
      map.addSource("drives", { type: "geojson", data: { type: "FeatureCollection", features } as Data });
      map.addLayer({ id: "drives-edge", type: "line", source: "drives", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": tokenColor(canvas, "white"), "line-width": 6 } });
      map.addLayer({ id: "drives", type: "line", source: "drives", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": tokenColor(canvas, "ink"), "line-width": 3 } });
    },
  };
}

// ── Customers on foot ────────────────────────────────────────────────────────────────

async function footPlan({ center, spots }: PlanInput): Promise<Plan | null> {
  const onFoot = await loadOnFoot(center);
  if (!onFoot) return null;
  const outer = onFoot.zones[15] ?? onFoot.zones[10] ?? onFoot.zones[5];
  const neighbors = spots.filter((s) => s.kind === "neighbors");
  return {
    camera: framed(center, outer ? zoneVertices(outer) : []),
    zoneTags: [15, 10, 5].flatMap((m): ZoneTagRequest[] => {
      const zone = onFoot.zones[m];
      const people = onFoot.people[m];
      return zone ? [{ key: `walk-${String(m)}`, zone, label: `${String(m)} min walk`, value: people ? `${count(people)} residents` : null }] : [];
    }),
    places: neighbors.map((s) => ({ key: s.key, lat: s.lat, lng: s.lng, text: s.name })),
    dots: neighbors.map((s) => ({ lat: s.lat, lng: s.lng, tone: "ink-mid", r: 4.5 })),
    inset: null,
    legend: null,
    paint: (map, canvas) => walkZoneLayers(map, canvas, onFoot.zones, [15, 10, 5]),
  };
}

// ── The 15-minute drive ──────────────────────────────────────────────────────────────

async function drivePlan({ type, center, spots }: PlanInput): Promise<Plan | null> {
  const [zone, drives] = await Promise.all([driveZone(center).catch(() => null), drivesTo(center, spots)]);
  if (!zone) return null;
  const inside = await (type === "industrial" ? businessesIn(zone) : householdsIn(zone)).catch(() => null);
  const far = drives.filter((d) => d.minutes <= 40);
  return {
    camera: framed(center, zoneVertices(zone)),
    zoneTags: [{ key: "drive", zone, label: "15 min drive", value: inside ? `${count(inside)} ${type === "industrial" ? "businesses" : "households"}` : null }],
    places: far.map((d) => ({ key: d.spot.key, lat: d.spot.lat, lng: d.spot.lng, text: `${tagName(d.spot.name)} · ${String(d.minutes)} min` })),
    dots: far.map((d) => ({ lat: d.spot.lat, lng: d.spot.lng, tone: "ink", r: 6 })),
    inset: zoneVertices(zone),
    legend: null,
    paint: (map, canvas) => zoneLayers(map, canvas, "drive", zone, 0.1),
  };
}

// ── What's being built ───────────────────────────────────────────────────────────────

/** A project's circle radius in px: by its homes, or a thousand square feet as a home. */
function radius(p: Project): number {
  const size = p.homes > 0 ? p.homes : p.sf / 1000;
  return Math.round(5 + Math.sqrt(Math.max(0, size)) * 0.75);
}

async function builtPlan({ center }: PlanInput): Promise<Plan | null> {
  const pipeline = await loadPipeline(center);
  if (!pipeline || pipeline.projects.length === 0) return null;
  const { projects, reach } = pipeline;
  const outer = reach.zones?.[10];
  return {
    camera: framed(center, [...projects.map((p): Position => [p.lng, p.lat]), ...(outer ? zoneVertices(outer) : [])]),
    zoneTags: outer ? [{ key: "walk-10", zone: outer, label: "10 min walk", value: null }] : [],
    places: projects.slice(0, 6).map((p) => ({ key: p.key, lat: p.lat, lng: p.lng, gap: radius(p) + 4, text: p.name })),
    dots: projects.map((p) => ({ lat: p.lat, lng: p.lng, tone: STATUSES[p.status].tone, r: radius(p), opacity: 0.85 })),
    inset: null,
    legend: {
      head: "Sized by homes",
      rows: [
        { label: "Under construction", swatch: "bg-ink" },
        { label: "Approved", swatch: "bg-ink-mid" },
        { label: "In review or proposed", swatch: "bg-line-strong" },
      ],
    },
    paint: (map, canvas) => walkZoneLayers(map, canvas, reach.zones, [10]),
  };
}

// ── Growth ───────────────────────────────────────────────────────────────────────────

// More people since 2010, by block group: the steps and each one's strength of ink.
const GROWTH_STEPS = [1, 250, 500, 1_000] as const;
const GROWTH_OPACITY = [0, 0.1, 0.2, 0.3, 0.45] as const;

async function growthPlan({ center }: PlanInput): Promise<Plan | null> {
  const growth = await loadGrowth(center);
  if (!growth || growth.then === 0) return null;
  const ring = circleRing(center, GROWTH_RING_M);
  const change = growth.now - growth.then;
  return {
    camera: framed(center, circleRing(center, GROWTH_REACH_M * 0.9), 12),
    zoneTags: [{ key: "ring", zone: ring, label: "1 mile", value: `${change >= 0 ? "+" : "−"}${count(Math.abs(change))} residents since 2010` }],
    places: [],
    dots: [],
    inset: null,
    legend: {
      head: "More residents than in 2010",
      rows: [
        { label: "1–249", swatch: "bg-ink/10" },
        { label: "250–499", swatch: "bg-ink/20" },
        { label: "500–999", swatch: "bg-ink/30" },
        { label: "1,000 or more", swatch: "bg-ink/45" },
      ],
    },
    paint: (map, canvas) => {
      const ink = tokenColor(canvas, "ink");
      const features = growth.groups.map((g) => ({
        type: "Feature",
        properties: { opacity: GROWTH_OPACITY[GROWTH_STEPS.filter((s) => g.change >= s).length] ?? 0 },
        geometry: g.geometry,
      }));
      // Under the water: a block group on the shore runs out into the harbor.
      const water = map.getStyle()?.layers.find((l) => "source-layer" in l && l["source-layer"] === "water")?.id;
      map.addSource("growth", { type: "geojson", data: { type: "FeatureCollection", features } as Data });
      map.addLayer({ id: "growth", type: "fill", source: "growth", paint: { "fill-color": ink, "fill-opacity": ["get", "opacity"] } }, water);
      map.addSource("ring", { type: "geojson", data: shape({ type: "LineString", coordinates: ring }) });
      map.addLayer({ id: "ring", type: "line", source: "ring", paint: { "line-color": ink, "line-width": 1.5, "line-dasharray": [3, 2] } });
    },
  };
}

// ── Getting here ─────────────────────────────────────────────────────────────────────

// The map frames the stations a long walk away too; farther ones are left off.
const STATION_FRAME_M = 1_800;

async function transitPlan({ center, spots }: PlanInput): Promise<Plan | null> {
  const [zones, walks] = await Promise.all([walkZones(center).catch(() => null), transitWalks(center, spots)]);
  const near = walks.filter((w) => w.spot.distance <= STATION_FRAME_M);
  if (!zones && near.length === 0) return null;
  const outer = zones?.[10] ?? zones?.[5];
  return {
    camera: framed(center, [...(outer ? zoneVertices(outer) : []), ...near.map((w): Position => [w.spot.lng, w.spot.lat])]),
    zoneTags: [10, 5].flatMap((m): ZoneTagRequest[] => {
      const zone = zones?.[m];
      return zone ? [{ key: `walk-${String(m)}`, zone, label: `${String(m)} min walk`, value: null }] : [];
    }),
    places: near.filter((w) => w.kind === "stations").map((w) => ({ key: w.spot.key, lat: w.spot.lat, lng: w.spot.lng, text: `${shortName(w.spot.name)} · ${String(w.minutes)} min` })),
    dots: [...near].reverse().map((w) => ({ lat: w.spot.lat, lng: w.spot.lng, tone: w.kind === "stations" ? "ink" : "ink-mid", r: w.kind === "stations" ? 6 : 4.5 })),
    inset: null,
    legend: null,
    paint: (map, canvas) => walkZoneLayers(map, canvas, zones, [10, 5]),
  };
}

const PLANS: Record<MapKind, (input: PlanInput) => Promise<Plan | null>> = {
  times: timesPlan,
  foot: footPlan,
  drive: drivePlan,
  built: builtPlan,
  growth: growthPlan,
  transit: transitPlan,
};

/** With nothing to draw on a map, the next that can: the walk zones last. */
const SPARE: Record<MapKind, readonly MapKind[]> = {
  times: ["drive", "transit"],
  foot: ["transit"],
  drive: ["transit"],
  built: ["growth", "transit"],
  growth: ["transit"],
  transit: [],
};

/** The picked map's plan, or a spare's; with no data at all, the streets and the property. */
export async function planFor(input: PlanInput): Promise<Plan> {
  for (const kind of [input.map, ...SPARE[input.map]]) {
    const plan = await PLANS[kind](input).catch(() => null);
    if (plan) return plan;
  }
  return { camera: framed(input.center, []), zoneTags: [], places: [], dots: [], inset: null, legend: null, paint: () => undefined };
}
