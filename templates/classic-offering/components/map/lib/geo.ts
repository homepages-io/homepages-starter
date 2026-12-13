// Plain geometry for the memorandum's map pages, DOM-free: distances, a point in a walk
// zone, a ring drawn as a polygon. Coordinates follow GeoJSON, [longitude, latitude].

export type Coord = { lat: number; lng: number };
export type Position = [number, number];

/** A polygon's rings (the outer first, then its holes), as GeoJSON writes them. */
export type Rings = Position[][];

/** A zone as the isochrone API returns it: a Polygon or a MultiPolygon. */
export type ZoneGeometry = { type: "Polygon"; coordinates: Rings } | { type: "MultiPolygon"; coordinates: Rings[] };

const EARTH_M = 6371008.8;
export const M_PER_MILE = 1609.344;

const rad = (deg: number): number => (deg * Math.PI) / 180;

/** The great-circle distance between two points, in metres. */
export function metresBetween(a: Coord, b: Coord): number {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Whether a point is inside one ring (ray casting; a point on the edge may go either way). */
function inRing(p: Coord, ring: readonly Position[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]!;
    const [xj, yj] = ring[j]!;
    if (yi > p.lat !== yj > p.lat && p.lng < ((xj - xi) * (p.lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function inPolygon(p: Coord, rings: Rings): boolean {
  const [outer, ...holes] = rings;
  if (!outer || !inRing(p, outer)) return false;
  return !holes.some((hole) => inRing(p, hole));
}

/** Whether a point is inside a zone. */
export function inZone(p: Coord, zone: ZoneGeometry): boolean {
  return zone.type === "Polygon" ? inPolygon(p, zone.coordinates) : zone.coordinates.some((poly) => inPolygon(p, poly));
}

/** Every outer-ring vertex of a zone, for framing a camera around it. */
export function zoneVertices(zone: ZoneGeometry): Position[] {
  const polys = zone.type === "Polygon" ? [zone.coordinates] : zone.coordinates;
  return polys.flatMap((rings) => rings[0] ?? []);
}

/** The point a radius away on a bearing (degrees clockwise from north). */
export function destination(from: Coord, metres: number, bearingDeg: number): Coord {
  const d = metres / EARTH_M;
  const b = rad(bearingDeg);
  const lat1 = rad(from.lat);
  const lng1 = rad(from.lng);
  const lat2 = Math.asin(Math.sin(lat1) * Math.cos(d) + Math.cos(lat1) * Math.sin(d) * Math.cos(b));
  const lng2 = lng1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(lat1), Math.cos(d) - Math.sin(lat1) * Math.sin(lat2));
  return { lat: (lat2 * 180) / Math.PI, lng: (lng2 * 180) / Math.PI };
}

/** A ring of `radius` metres around a point, as a closed GeoJSON ring of `steps` sides. */
export function circleRing(center: Coord, metres: number, steps = 128): Position[] {
  const ring: Position[] = [];
  for (let i = 0; i <= steps; i++) {
    const p = destination(center, metres, (360 * i) / steps);
    ring.push([p.lng, p.lat]);
  }
  return ring;
}

/** The [west, south, east, north] box around a set of positions. */
export function boxOf(points: readonly Position[]): [number, number, number, number] | null {
  if (points.length === 0) return null;
  let w = Infinity;
  let s = Infinity;
  let e = -Infinity;
  let n = -Infinity;
  for (const [x, y] of points) {
    w = Math.min(w, x);
    s = Math.min(s, y);
    e = Math.max(e, x);
    n = Math.max(n, y);
  }
  return [w, s, e, n];
}
