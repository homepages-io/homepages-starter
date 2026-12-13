// Place-row rules the neighborhood render decides with. The binding layer normalizes a
// `poi` list, not its rows, so a cleared name or a bad coordinate pair reaches here.

import type { PoiValue } from "@homepages/concrete";

/** Whether a row prints on its card: a cleared name stays in storage, and would print as
 *  a blank line. */
export function isNamed(row: PoiValue): boolean {
  return row.name !== null && row.name !== "";
}

/** Whether a row gets a pin: named, with a finite pair. */
export function isMappable(row: PoiValue): row is PoiValue & { lat: number; lng: number } {
  return isNamed(row) && Number.isFinite(row.lat) && Number.isFinite(row.lng);
}
