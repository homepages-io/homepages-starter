"use client";

// The public data the map pages read while the memorandum is captured, fetched from the
// browser. Two islands on one page (the map and the column beside it) ask for the same
// data, and so do two pages (the location and the pipeline share a walk zone), so every
// request is made once per document and shared: the islands are separate bundles, so the
// cache lives on the window. Mapbox's zones also drift a little between calls; sharing one
// answer keeps every page drawing the same zone it counted in.

import type { Coord, ZoneGeometry } from "./geo";
import { MAPBOX_TOKEN } from "./mapbox";

/** How long one request may take before its block is drawn without it. */
export const REQUEST_TIMEOUT_MS = 12_000;

// The Census API answers 503 now and then, and its error page carries no CORS header, so a
// page sees only a failed request. A failed request is tried again, up to four times in all,
// inside a budget that stays under the capture's deadline (./capture.ts).
const RETRY_WAITS_MS = [400, 1_000, 2_000];
const RETRY_BUDGET_MS = 16_000;

/** Worth another try: the service is busy or failing, not refusing the question. */
const transient = (status: number): boolean => status === 408 || status === 429 || status >= 500;

async function getJson(url: string, timeoutMs: number): Promise<unknown> {
  const started = performance.now();
  for (let tries = 0; ; tries++) {
    const left = RETRY_BUDGET_MS - (performance.now() - started);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), Math.min(timeoutMs, left));
    let failure: Error;
    try {
      const response = await fetch(url, { signal: controller.signal });
      if (response.ok) return (await response.json()) as unknown;
      failure = new Error(`HTTP ${String(response.status)}`);
      if (!transient(response.status)) throw failure;
    } catch (error) {
      failure = error instanceof Error ? error : new Error(String(error));
      const status = /^HTTP (\d+)$/.exec(failure.message)?.[1];
      if (status && !transient(Number(status))) throw failure;
    } finally {
      window.clearTimeout(timer);
    }
    const wait = RETRY_WAITS_MS[tries];
    if (wait === undefined || performance.now() - started + wait >= RETRY_BUDGET_MS) throw failure;
    await new Promise((resolve) => window.setTimeout(resolve, wait));
  }
}

const CACHE_KEY = "__classicOfferingRequests";

type Cache = Map<string, Promise<unknown>>;

function cache(): Cache {
  const host = window as unknown as Record<string, Cache | undefined>;
  host[CACHE_KEY] ??= new Map();
  return host[CACHE_KEY];
}

/** GET a URL as JSON, once per document; tries again when the service is busy (getJson). */
export function sharedJson<T>(url: string, timeoutMs = REQUEST_TIMEOUT_MS): Promise<T> {
  const requests = cache();
  const known = requests.get(url);
  if (known) return known as Promise<T>;
  const request = getJson(url, timeoutMs);
  // A failure is shared too, so both islands drop the same block; it is forgotten after a
  // while, so a live editor canvas tries again on a later edit.
  request.catch(() => window.setTimeout(() => requests.delete(url), 30_000));
  requests.set(url, request);
  return request as Promise<T>;
}

/** A settled request: its value, or null when it failed or timed out. */
export async function settled<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch {
    return null;
  }
}

// ── Mapbox: walk zones and walk times ────────────────────────────────────────────────

/** The walk zones, keyed by minutes. */
export type Zones = Partial<Record<number, ZoneGeometry>>;

type IsochroneResponse = { features?: { properties?: { contour?: number }; geometry?: ZoneGeometry }[] };

/** Mapbox's walking isochrones around a point, at 5, 10 and 15 minutes. */
export async function walkZones(at: Coord): Promise<Zones> {
  const url =
    `https://api.mapbox.com/isochrone/v1/mapbox/walking/${at.lng.toFixed(6)},${at.lat.toFixed(6)}` +
    `?contours_minutes=5,10,15&polygons=true&denoise=1&access_token=${MAPBOX_TOKEN}`;
  const body = await sharedJson<IsochroneResponse>(url);
  const zones: Zones = {};
  for (const feature of body.features ?? []) {
    const minutes = feature.properties?.contour;
    if (typeof minutes === "number" && feature.geometry) zones[minutes] = feature.geometry;
  }
  if (zones[5] === undefined && zones[10] === undefined) throw new Error("no walk zones");
  return zones;
}

type MatrixResponse = { code?: string; durations?: (number | null)[][] };

/** The Matrix API takes 25 points a request: the property and 24 places. */
const MATRIX_MAX_PLACES = 24;

/**
 * Walking seconds from the property to each place, by Mapbox's walking router, in the
 * places' order; null where the router found no way. Only the first 24 are asked.
 */
export async function walkSeconds(from: Coord, places: readonly Coord[]): Promise<(number | null)[]> {
  const asked = places.slice(0, MATRIX_MAX_PLACES);
  if (asked.length === 0) return [];
  const points = [from, ...asked].map((p) => `${p.lng.toFixed(6)},${p.lat.toFixed(6)}`).join(";");
  const url = `https://api.mapbox.com/directions-matrix/v1/mapbox/walking/${points}?sources=0&annotations=duration&access_token=${MAPBOX_TOKEN}`;
  const body = await sharedJson<MatrixResponse>(url);
  const row = body.durations?.[0];
  if (body.code !== "Ok" || !row) throw new Error("no walk times");
  return places.map((_, i) => (i < asked.length ? (row[i + 1] ?? null) : null));
}

/** Seconds on foot as whole minutes, never under one. */
export function walkMinutes(seconds: number): number {
  return Math.max(1, Math.round(seconds / 60));
}
