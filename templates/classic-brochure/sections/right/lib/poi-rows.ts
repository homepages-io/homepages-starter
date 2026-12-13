// How a place prints its distance: minutes on foot while a walk is a reasonable thing to
// offer, miles past that, on a row as one phrase and on a card as a figure and its unit.

const METERS_PER_MILE = 1609.344;
/** An unhurried walking pace, 80 m a minute (4.8 km/h). */
const WALK_METERS_PER_MINUTE = 80;
/** The longest walk worth printing as one; a farther place prints in miles. */
export const WALK_MAX_MINUTES = 20;

/** A card's distance: the figure set large and its unit beside it. */
export type DistanceFigure = { figure: string; unit: "min" | "mi" };

/** A distance as the design prints it, or null for no distance. */
export function distanceFigure(meters: number | null | undefined): DistanceFigure | null {
  if (meters === null || meters === undefined || !Number.isFinite(meters) || meters < 0) return null;
  const minutes = Math.max(1, Math.round(meters / WALK_METERS_PER_MINUTE));
  if (minutes <= WALK_MAX_MINUTES) return { figure: String(minutes), unit: "min" };
  return { figure: (Math.round((meters / METERS_PER_MILE) * 10) / 10).toFixed(1), unit: "mi" };
}

/** A row's distance: "6 min walk" or "2.1 mi"; null for no distance. */
export function distancePhrase(meters: number | null | undefined): string | null {
  const distance = distanceFigure(meters);
  if (!distance) return null;
  return distance.unit === "min" ? `${distance.figure} min walk` : `${distance.figure} mi`;
}

/** A row's number, two digits as the design sets it: "01". */
export function placeNumber(index: number): string {
  return String(index + 1).padStart(2, "0");
}

/** Whether a place has coordinates the map can pin. */
export function isMappable(place: { lat?: number | null; lng?: number | null }): place is { lat: number; lng: number } {
  return typeof place.lat === "number" && Number.isFinite(place.lat) && typeof place.lng === "number" && Number.isFinite(place.lng);
}
