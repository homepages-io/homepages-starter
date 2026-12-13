// The trade area's figures, read from the U.S. Census Bureau while the memorandum is
// captured: every block group whose centre lies within 5 miles of the property (TIGERweb),
// then the American Community Survey's 5-year estimates for each (one call a county),
// summed ring by ring. Only these seven figures are pulled. No protected characteristic
// (race, ethnicity, age, sex, religion, disability, family status) is ever asked for.

import { sharedJson } from "../../../components/map/lib/fetch";
import { type Coord, M_PER_MILE, metresBetween } from "../../../components/map/lib/geo";

// The Census Data API needs a key; it rides in this bundle, as every browser call must.
// TODO: replace with HomePages' Census key (for-travis.md request 13)
export const CENSUS_KEY = "4df8592124416ba0b724c987c71a19055cb3bc9e";

/** The ACS release the figures come from, as its source line names it. */
export const ACS_YEAR = 2024;
export const ACS_SPAN = "2020–2024";

export const RINGS_MI = [1, 3, 5] as const;
/** The outer ring, the farthest any figure counts. */
export const OUTER_MI = 5;

// TIGERweb's current block groups, the geography the 2020-based ACS releases are cut to.
const TIGER_BLOCK_GROUPS = "https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Tracts_Blocks/MapServer/1/query";

// Each figure's ACS variables. B25003 is tenure (households = occupied homes, and renters);
// B19025 aggregate household income; B15003 schooling of adults 25 and over (bachelor's,
// master's, professional, doctorate); B08301 how workers get to work.
const VARS = {
  population: "B01003_001E",
  households: "B25003_001E",
  renters: "B25003_003E",
  income: "B19025_001E",
  adults: "B15003_001E",
  bachelors: "B15003_022E",
  masters: "B15003_023E",
  professional: "B15003_024E",
  doctorate: "B15003_025E",
  workers: "B08301_001E",
  drive: "B08301_002E",
  transit: "B08301_010E",
  bike: "B08301_018E",
  walk: "B08301_019E",
  home: "B08301_021E",
} as const;
type Var = keyof typeof VARS;

export type BlockGroup = { geoid: string; state: string; county: string; miles: number; areaM2: number };

type TigerResponse = { features?: { attributes?: Record<string, string | number | null> }[] };

/** Every block group whose centre lies within the outer ring, with its distance in miles. */
export async function blockGroupsAround(center: Coord): Promise<BlockGroup[]> {
  const outer = OUTER_MI;
  const url =
    `${TIGER_BLOCK_GROUPS}?geometry=${center.lng.toFixed(6)},${center.lat.toFixed(6)}&geometryType=esriGeometryPoint&inSR=4326` +
    `&distance=${String(outer)}&units=esriSRUnit_StatuteMile&spatialRel=esriSpatialRelIntersects` +
    `&outFields=GEOID,STATE,COUNTY,CENTLAT,CENTLON,AREALAND&returnGeometry=false&f=json`;
  const body = await sharedJson<TigerResponse>(url);
  const groups: BlockGroup[] = [];
  for (const { attributes: a } of body.features ?? []) {
    if (!a) continue;
    const at = { lat: Number(a.CENTLAT), lng: Number(a.CENTLON) };
    if (!Number.isFinite(at.lat) || !Number.isFinite(at.lng)) continue;
    const miles = metresBetween(center, at) / M_PER_MILE;
    if (miles <= outer) groups.push({ geoid: String(a.GEOID), state: String(a.STATE), county: String(a.COUNTY), miles, areaM2: Number(a.AREALAND) || 0 });
  }
  if (groups.length === 0) throw new Error("no block groups");
  return groups;
}

/** One block group's estimates; a value the Bureau withholds (a negative code) is null. */
export type Estimates = Record<Var, number | null>;

/** The ACS estimates of every block group in the counties the groups fall in, by GEOID. */
export async function estimatesFor(groups: readonly BlockGroup[]): Promise<Map<string, Estimates>> {
  const counties = [...new Set(groups.map((g) => `${g.state}:${g.county}`))];
  const names = Object.values(VARS).join(",");
  const tables = await Promise.all(
    counties.map((c) => {
      const [state, county] = c.split(":");
      const url = `https://api.census.gov/data/${String(ACS_YEAR)}/acs/acs5?get=${names}&for=block%20group:*&in=state:${state ?? ""}%20county:${county ?? ""}%20tract:*&key=${CENSUS_KEY}`;
      return sharedJson<string[][]>(url);
    }),
  );
  const out = new Map<string, Estimates>();
  for (const table of tables) {
    const [head, ...rows] = table;
    if (!head) continue;
    const col = (name: string) => head.indexOf(name);
    for (const r of rows) {
      const geoid = `${r[col("state")] ?? ""}${r[col("county")] ?? ""}${r[col("tract")] ?? ""}${r[col("block group")] ?? ""}`;
      const e = {} as Estimates;
      for (const [key, name] of Object.entries(VARS) as [Var, string][]) {
        const v = Number(r[col(name)]);
        e[key] = Number.isFinite(v) && v >= 0 ? v : null;
      }
      out.set(geoid, e);
    }
  }
  if (out.size === 0) throw new Error("no estimates");
  return out;
}

/** One ring's figures; a share or an average with no base is null and its cell is left blank. */
export type RingFigures = {
  miles: number;
  population: number;
  households: number;
  income: number | null;
  degree: number | null;
  activeCommute: number | null;
  workFromHome: number | null;
  renters: number | null;
};

/** Sums the block groups inside each ring (each ring counts every group within it). */
export function ringFigures(groups: readonly BlockGroup[], estimates: ReadonlyMap<string, Estimates>): RingFigures[] {
  return RINGS_MI.map((miles) => {
    const sum = (key: Var, where: (e: Estimates) => boolean = () => true) => {
      let total = 0;
      for (const g of groups) {
        if (g.miles > miles) continue;
        const e = estimates.get(g.geoid);
        if (e && where(e)) total += e[key] ?? 0;
      }
      return total;
    };
    const share = (part: number, whole: number) => (whole > 0 ? part / whole : null);
    // Income over the households of the groups that report it, so a withheld total never
    // pulls the average down.
    const reported = (e: Estimates) => e.income !== null;
    const commuters = sum("workers") - sum("home");
    return {
      miles,
      population: sum("population"),
      households: sum("households"),
      income: share(sum("income", reported), sum("households", reported)),
      degree: share(sum("bachelors") + sum("masters") + sum("professional") + sum("doctorate"), sum("adults")),
      activeCommute: share(sum("transit") + sum("bike") + sum("walk"), commuters),
      workFromHome: share(sum("home"), sum("workers")),
      renters: share(sum("renters"), sum("households")),
    };
  });
}

/** The rings' figures around a point, or null when either source failed. */
export async function loadRings(center: Coord): Promise<{ groups: BlockGroup[]; estimates: Map<string, Estimates>; rings: RingFigures[] } | null> {
  try {
    const groups = await blockGroupsAround(center);
    const estimates = await estimatesFor(groups);
    const rings = ringFigures(groups, estimates);
    return rings[0] && rings[0].population > 0 ? { groups, estimates, rings } : null;
  } catch {
    return null;
  }
}
