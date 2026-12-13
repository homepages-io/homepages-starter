// Place-row rules the category lists and the map's place card print with.

import type { PoiValue } from "@homepages/concrete";

/** A distance as a row prints it: miles to one decimal, or null when the row has none. */
export function formatDistance(distanceM: PoiValue["distance_m"]): string | null {
  if (distanceM == null || !Number.isFinite(distanceM)) return null;
  return `${(distanceM / 1609.344).toFixed(1)} mi`;
}
