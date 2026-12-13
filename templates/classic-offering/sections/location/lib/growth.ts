// How many more (or fewer) people live around the property than in 2010: the 2010 and 2020
// Census counts by block, the 2010 blocks placed in the 2020 block group their centre is in.

import { sharedJson } from "../../../components/map/lib/fetch";
import { type Coord, inZone, M_PER_MILE, metresBetween, type ZoneGeometry } from "../../../components/map/lib/geo";
import { blocksAround } from "./walk";

/** The map's reach; the headline counts one mile. */
export const GROWTH_REACH_M = Math.round(1.25 * M_PER_MILE);
export const GROWTH_RING_M = M_PER_MILE;
// Wider than the groups shown, so a group at the edge keeps every block of its own.
const BLOCKS_REACH_M = GROWTH_REACH_M + 2_500;

export type GrowthGroup = { geoid: string; geometry: ZoneGeometry; change: number };
export type Growth = { then: number; now: number; groups: GrowthGroup[] };

type Shapes = { features?: { properties: { GEOID?: string }; geometry: ZoneGeometry }[] };

export async function loadGrowth(center: Coord): Promise<Growth | null> {
  try {
    const shapes = sharedJson<Shapes>(
      "https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/tigerWMS_Census2020/MapServer/8/query" +
        `?geometry=${center.lng.toFixed(6)},${center.lat.toFixed(6)}&geometryType=esriGeometryPoint&inSR=4326&distance=${String(GROWTH_REACH_M)}&units=esriSRUnit_Meter` +
        "&spatialRel=esriSpatialRelIntersects&outFields=GEOID&returnGeometry=true&outSR=4326&maxAllowableOffset=0.0001&geometryPrecision=5&f=geojson",
    );
    const [body, now, then] = await Promise.all([shapes, blocksAround(center, BLOCKS_REACH_M, 2020), blocksAround(center, BLOCKS_REACH_M, 2010)]);
    const within = (blocks: typeof now) => blocks.reduce((t, b) => (metresBetween(center, b) <= GROWTH_RING_M ? t + b.people : t), 0);
    const nowBy = new Map<string, number>();
    for (const b of now) nowBy.set(b.geoid.slice(0, 12), (nowBy.get(b.geoid.slice(0, 12)) ?? 0) + b.people);
    const groups = (body.features ?? []).flatMap((f): GrowthGroup[] => {
      const geoid = f.properties.GEOID;
      if (!geoid) return [];
      const before = then.reduce((t, b) => (inZone(b, f.geometry) ? t + b.people : t), 0);
      const after = nowBy.get(geoid) ?? 0;
      return before === 0 && after === 0 ? [] : [{ geoid, geometry: f.geometry, change: after - before }];
    });
    return { then: within(then), now: within(now), groups };
  } catch {
    return null;
  }
}
