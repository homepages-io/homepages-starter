// What's being built near a Boston property: the City's large-project (Article 80) records
// not yet complete, read from data.boston.gov while the memorandum is captured, kept when
// they fall inside Mapbox's 10-minute walk zone around the property. For both islands.

import { sharedJson, walkZones, type Zones } from "../../../components/map/lib/fetch";
import { type Coord, inZone, M_PER_MILE, metresBetween } from "../../../components/map/lib/geo";

// Boston Planning Department's development projects, on the City's open-data portal (CKAN).
const RESOURCE = "32e3dc10-182d-4f51-bbd9-4c28b525f1ed";

// The portal's SQL refuses most functions, so every open large project in the city is
// asked for (a couple of hundred rows) and the walk zone picks them here.
const SQL =
  "SELECT project__project_name AS name, project_status AS status, total_residential_units AS homes, gross_square_footage AS sf, latitude, longitude " +
  `FROM "${RESOURCE}" WHERE project__record_type = 'Large Project' AND project_status <> 'Construction Complete'`;

/** The portal's statuses, in the words the page prints, and each one's colour token. */
export const STATUSES = {
  "Permitted / Under Construction": { label: "Under construction", tone: "ink", swatch: "bg-ink" },
  "Board Approved": { label: "Approved", tone: "ink-mid", swatch: "bg-ink-mid" },
  "Under Review": { label: "In review", tone: "line-strong", swatch: "bg-line-strong" },
  "Letter of Intent": { label: "Proposed", tone: "line-strong", swatch: "bg-line-strong" },
} as const;
export type Status = keyof typeof STATUSES;

export type Project = Coord & { key: string; name: string; status: Status; homes: number; sf: number };

type Row = Record<string, string | null>;
type SqlResponse = { success?: boolean; result?: { records?: Row[] } };

const num = (v: string | null | undefined) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
};

/** Every open large project the portal places. */
async function openProjects(): Promise<Project[]> {
  const body = await sharedJson<SqlResponse>(`https://data.boston.gov/api/3/action/datastore_search_sql?sql=${encodeURIComponent(SQL)}`);
  if (!body.success) throw new Error("no projects");
  return (body.result?.records ?? []).flatMap((r, i) => {
    const lat = Number(r.latitude);
    const lng = Number(r.longitude);
    const status = r.status as Status;
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat === 0 || !(status in STATUSES) || !r.name) return [];
    return [{ key: `${String(i)}:${r.name}`, name: r.name.trim(), status, homes: num(r.homes), sf: num(r.sf), lat, lng }];
  });
}

/** Where the projects were counted: the 10-minute walk zone, or half a mile as the crow flies. */
export type Reach = { zones: Zones | null; phrase: string };

// Without a walk zone the page counts within half a mile, and says so.
const FALLBACK_M = M_PER_MILE / 2;

export type Pipeline = { reach: Reach; projects: Project[] };

/** The open large projects near the property, largest first; null when the City gave none. */
export async function loadPipeline(center: Coord): Promise<Pipeline | null> {
  const [zones, all] = await Promise.all([walkZones(center).catch(() => null), openProjects().catch(() => null)]);
  if (!all) return null;
  const zone = zones?.[10];
  const near = zone ? all.filter((p) => inZone(p, zone)) : all.filter((p) => metresBetween(center, p) <= FALLBACK_M);
  const reach = { zones, phrase: zone ? "within a 10-minute walk" : "within half a mile" };
  return { reach, projects: near.sort((a, b) => b.homes - a.homes || b.sf - a.sf) };
}

/** Floor area as the table prints it: "260K SF", "1.56M SF". */
export function floorArea(sf: number): string {
  if (sf <= 0) return "";
  if (sf >= 1_000_000) return `${(sf / 1_000_000).toFixed(2).replace(/\.?0+$/, "")}M`;
  return `${String(Math.round(sf / 1000))}K`;
}

// Boston's own name and its neighbourhoods, as an address may give them for its city.
const BOSTON = new Set(
  [
    "boston",
    "south boston",
    "east boston",
    "charlestown",
    "dorchester",
    "roxbury",
    "mattapan",
    "jamaica plain",
    "roslindale",
    "west roxbury",
    "hyde park",
    "brighton",
    "allston",
    "back bay",
    "beacon hill",
    "north end",
    "south end",
    "west end",
    "fenway",
    "mission hill",
    "seaport",
    "chinatown",
    "bay village",
    "leather district",
    "readville",
  ],
);

/** Whether an address is in the City of Boston, by its city or neighbourhood name. */
export function inBoston(city: string | null | undefined, state: string | null | undefined): boolean {
  if (!city) return false;
  const st = (state ?? "").trim().toLowerCase();
  if (st !== "" && st !== "ma" && st !== "massachusetts") return false;
  return BOSTON.has(city.trim().toLowerCase());
}
