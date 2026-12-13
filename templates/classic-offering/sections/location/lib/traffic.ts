// Vehicles a day on the property's own street, from MassDOT's traffic inventory. A street the
// inventory only gives a default for (no count year) prints nothing, and a neighbouring street's
// count is never borrowed. Massachusetts only; elsewhere the figure drops out.

import { sharedJson } from "../../../components/map/lib/fetch";
import type { Coord } from "../../../components/map/lib/geo";

const INVENTORY = "https://gis.massdot.state.ma.us/arcgis/rest/services/Roads/TrafficInventoryYearEnd/MapServer/1/query";
const INVENTORY_YEAR = 2024;
const NEAR_M = 80;

/** The inventory's derivations that are a count of the street, not one grown from an older year. */
const COUNTED = new Set([1, 4, 10, 11, 12]);

export type Traffic = { vehicles: number; when: string; street: string; from: number };

const LONG: Record<string, string> = {
  w: "west",
  e: "east",
  n: "north",
  s: "south",
  st: "street",
  rd: "road",
  ave: "avenue",
  av: "avenue",
  blvd: "boulevard",
  dr: "drive",
  hwy: "highway",
  sq: "square",
  ln: "lane",
  pl: "place",
  pkwy: "parkway",
  tpke: "turnpike",
  ct: "court",
  ter: "terrace",
};

/** "318 W Sixth St" and "WEST SIXTH STREET" as one key: no number, no unit, every word spelled out. */
const streetKey = (street: string): string =>
  (street.split(",")[0] ?? "")
    .toLowerCase()
    .replace(/[.#]/g, "")
    .replace(/^\s*[\d–-]+[a-z]?\s+/, "")
    .split(/\s+/)
    .map((w) => LONG[w] ?? w)
    .join(" ")
    .trim();

type Rows = { features?: { attributes?: Record<string, string | number | null> }[] };

export async function trafficOn(center: Coord, street: string | null): Promise<Traffic | null> {
  const key = street ? streetKey(street) : "";
  if (key === "") return null;
  const body = await sharedJson<Rows>(
    `${INVENTORY}?geometry=${center.lng.toFixed(6)},${center.lat.toFixed(6)}&geometryType=esriGeometryPoint&inSR=4326&distance=${String(NEAR_M)}&units=esriSRUnit_Meter` +
      "&spatialRel=esriSpatialRelIntersects&outFields=St_Name,AADT,AADT_Year,AADT_Deriv&returnGeometry=false&f=json",
  );
  const rows = (body.features ?? []).flatMap(({ attributes: a }) => (a && Number(a.AADT_Year) > 0 && streetKey(String(a.St_Name ?? "")) === key ? [a] : []));
  const most = rows.sort((a, b) => Number(b.AADT) - Number(a.AADT))[0];
  if (!most || !(Number(most.AADT) > 0)) return null;
  const from = Number(most.AADT_Year);
  const name = key.replace(/\b[a-z]/g, (c) => c.toUpperCase());
  return { vehicles: Number(most.AADT), street: name, from, when: COUNTED.has(Number(most.AADT_Deriv)) ? String(from) : `${String(INVENTORY_YEAR)} est.` };
}

/** The source line's words for the figure. */
export const trafficSource = (t: Traffic): string =>
  t.when.endsWith("est.")
    ? `Traffic: MassDOT ${String(INVENTORY_YEAR)} traffic inventory, ${t.street}, an estimate from ${String(t.from)}.`
    : `Traffic: MassDOT ${String(INVENTORY_YEAR)} traffic inventory, ${t.street}, counted ${String(t.from)}.`;
