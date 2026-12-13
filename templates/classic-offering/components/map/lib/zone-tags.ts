"use client";

// Where a zone's tag ("10 MIN WALK · 14,210 people") goes: on the zone's outline at its top,
// else at its right, bottom or left, wherever the tag covers no other mark.

import type { Map as MapboxMap } from "mapbox-gl";

import { type Position, type ZoneGeometry, zoneVertices } from "./geo";
import { project } from "./print-map";
import { firstClearSpot, type Rect } from "./tags";

/** A zone to tag: its label in capitals, and the figure beside it. */
export type ZoneTagRequest = { key: string; zone: ZoneGeometry | Position[]; label: string; value: string | null };
export type ZoneTagSpot = { key: string; label: string; value: string | null; x: number; y: number; box: Rect };

// The label is `type-label` capitals (7.5pt, wide tracking), the figure `type-small`, in a
// 6px-padded box with a hairline.
const LABEL_CHAR = 8;
const VALUE_CHAR = 6.1;
const tagSize = (r: ZoneTagRequest) => ({ w: Math.ceil(r.label.length * LABEL_CHAR + (r.value ? r.value.length * VALUE_CHAR + 6 : 0) + 16), h: 22 });

/** A tag spot for each zone, in the order given; each keeps off the marks and the others. */
export function zoneTagSpots(map: MapboxMap, requests: readonly ZoneTagRequest[], frame: { w: number; h: number }, keepOut: readonly Rect[]): ZoneTagSpot[] {
  const taken = [...keepOut];
  const out: ZoneTagSpot[] = [];
  for (const r of requests) {
    const vertices = Array.isArray(r.zone) ? r.zone : zoneVertices(r.zone);
    const points = vertices.map(([lng, lat]) => project(map, { lat, lng }));
    if (points.length === 0) continue;
    const by = (pick: (a: { x: number; y: number }, b: { x: number; y: number }) => boolean) => points.reduce((best, p) => (pick(p, best) ? p : best));
    const corners = [by((p, b) => p.y < b.y), by((p, b) => p.y > b.y), by((p, b) => p.x > b.x), by((p, b) => p.x < b.x)];
    // Nudged inside the frame: a zone's far side may touch the map's edge.
    const size = tagSize(r);
    const spots = [...corners, ...points.filter((_, i) => i % 24 === 0)].map((p) => ({
      x: Math.min(Math.max(p.x, size.w / 2 + 6), frame.w - size.w / 2 - 6),
      y: Math.min(Math.max(p.y, size.h / 2 + 6), frame.h - size.h / 2 - 6),
    }));
    const spot = firstClearSpot(spots, size, frame, taken);
    if (!spot) continue;
    taken.push(spot.box);
    out.push({ key: r.key, label: r.label, value: r.value, ...spot });
  }
  return out;
}
