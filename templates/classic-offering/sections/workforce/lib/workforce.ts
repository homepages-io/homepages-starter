// The workforce page's figures, read from the U.S. Census Bureau while the memorandum is
// captured: jobs and businesses by ZIP code (County Business Patterns), and from the American
// Community Survey the schooling and the commutes the trade area already reads. The ZIP codes
// are picked by rule: the property's own, and every one whose centre is within a mile.

import { sharedJson } from "../../../components/map/lib/fetch";
import { type Coord, M_PER_MILE, metresBetween } from "../../../components/map/lib/geo";
import { ACS_SPAN, blockGroupsAround, CENSUS_KEY, estimatesFor, type RingFigures, ringFigures } from "../../trade-area/lib/census";

const CBP_YEAR = "2023";
const ZCTA = "https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/PUMA_TAD_TAZ_UGA_ZCTA/MapServer/1/query";

export type Zip = { zip: string; name: string; jobs: number; businesses: number };
export type Workforce = {
  jobs: { jobs: number; businesses: number; zips: Zip[] } | null;
  rings: RingFigures[];
  commute: { label: string; share: number }[];
  cbpYear: string;
  acsSpan: string;
};

type Zctas = { features?: { attributes?: Record<string, string | null> }[] };

async function zipsAround(center: Coord): Promise<{ own: Set<string>; all: string[] }> {
  const at = `geometry=${center.lng.toFixed(6)},${center.lat.toFixed(6)}&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=ZCTA5,INTPTLAT,INTPTLON&returnGeometry=false&f=json`;
  const [own, near] = await Promise.all([
    sharedJson<Zctas>(`${ZCTA}?${at}`),
    sharedJson<Zctas>(`${ZCTA}?${at}&distance=${String(Math.round(M_PER_MILE))}&units=esriSRUnit_Meter`),
  ]);
  const zips = new Set<string>();
  const mine = new Set<string>();
  for (const f of own.features ?? []) if (f.attributes?.ZCTA5) mine.add(f.attributes.ZCTA5);
  for (const z of mine) zips.add(z);
  for (const f of near.features ?? []) {
    const a = f.attributes;
    if (!a?.ZCTA5) continue;
    if (metresBetween(center, { lat: Number(a.INTPTLAT), lng: Number(a.INTPTLON) }) <= M_PER_MILE) zips.add(a.ZCTA5);
  }
  return { own: mine, all: [...zips] };
}

/** "South Boston, 02127" from "ZIP 02127 (South Boston, MA)". */
const zipName = (name: string, zip: string): string => {
  const place = /\(([^,)]+)/.exec(name)?.[1];
  return place ? `${place} (${zip})` : zip;
};

async function jobsAround(center: Coord): Promise<NonNullable<Workforce["jobs"]>> {
  const zips = await zipsAround(center);
  const [head, ...rows] = await sharedJson<string[][]>(
    `https://api.census.gov/data/${CBP_YEAR}/cbp?get=NAME,EMP,ESTAB&for=zip%20code:${zips.all.join(",")}&NAICS2017=00&key=${CENSUS_KEY}`,
  );
  const col = (name: string) => head?.indexOf(name) ?? -1;
  const found = rows
    .map((r) => {
      const zip = r[col("zip code")] ?? "";
      return { zip, name: zipName(r[col("NAME")] ?? "", zip), jobs: Number(r[col("EMP")]), businesses: Number(r[col("ESTAB")]) };
    })
    .filter((z) => z.jobs > 0)
    .sort((a, b) => b.jobs - a.jobs);
  const most = found.reduce((t, z) => t + z.jobs, 0);
  const list = found.filter((z) => zips.own.has(z.zip) || z.jobs >= most * 0.01);
  if (list.length === 0) throw new Error("no jobs");
  const sum = (key: "jobs" | "businesses") => list.reduce((t, z) => t + z[key], 0);
  return { jobs: sum("jobs"), businesses: sum("businesses"), zips: list };
}

/** Everything the page prints, or null when the Census gave nothing at all. */
export async function loadWorkforce(center: Coord): Promise<Workforce | null> {
  const [jobs, acs] = await Promise.all([
    jobsAround(center).catch(() => null),
    (async () => {
      const groups = await blockGroupsAround(center);
      return { groups, estimates: await estimatesFor(groups) };
    })().catch(() => null),
  ]);
  if (!jobs && !acs) return null;
  const rings = acs ? ringFigures(acs.groups, acs.estimates) : [];
  const total = (key: "workers" | "drive" | "transit" | "walk" | "bike" | "home") =>
    (acs?.groups ?? []).reduce((t, g) => (g.miles > 1 ? t : t + (acs?.estimates.get(g.geoid)?.[key] ?? 0)), 0);
  const workers = total("workers");
  const commute =
    workers > 0
      ? ([["Drive", "drive"], ["Work from home", "home"], ["Transit", "transit"], ["Walk", "walk"], ["Bike", "bike"]] as const)
          .map(([label, key]) => ({ label, share: total(key) / workers }))
          .sort((a, b) => b.share - a.share)
      : [];
  return { jobs, rings, commute, cbpYear: CBP_YEAR, acsSpan: ACS_SPAN };
}
