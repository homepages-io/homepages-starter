// Room counts as the listing words them. A home with no bedroom is a studio: the hero's
// range ("Studio-3 Bedrooms") and a unit's own row ("Studio") both say so, never "0".

export const STUDIO = "Studio";

/** A unit's bedroom count: "Studio" for none, the number otherwise, "—" when unknown. */
export function formatBedroomCount(value: number | null): string {
  if (value === null) return "—";
  return value === 0 ? STUDIO : new Intl.NumberFormat("en-US").format(value);
}

/**
 * The noun after a unit's room count: singular below two ("1 Bedroom"), plural from two
 * up ("2 Bedrooms"). Null after a studio's bedroom count, which "Studio" already names.
 */
export function roomCountNoun(
  value: number | null,
  singular: string,
  plural: string,
  { studio = false }: { studio?: boolean } = {},
): string | null {
  if (studio && value === 0) return null;
  return value !== null && value < 2 ? singular : plural;
}
