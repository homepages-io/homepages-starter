// The multi-unit rail's building-wide figures, each computed over one unit column.

import type { Facts } from "@homepages/concrete";

/** A numeric unit column (beds or baths) as a "2–3" range, the single number when min
 *  equals max; null when no unit carries the field. */
export function rangeOf(column: readonly (number | null)[]): string | null {
  const values = column.filter((value): value is number => value != null);
  if (values.length === 0) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  return min === max ? String(min) : `${String(min)}–${String(max)}`;
}

/** The lowest numeric unit price, compacted for the rail ("1.25m+", "980k+"); null when
 *  no unit prices numerically. Rounded to the thousand first, so 999,500 reads "1m+",
 *  never "1000k+". */
export function priceFrom(column: readonly (Facts["units"][number]["price"] | null)[]): string | null {
  const prices = column
    .map((price) => Number(String(price ?? "").replace(/[^0-9.]/g, "")))
    .filter((value) => Number.isFinite(value) && value > 0);
  if (prices.length === 0) return null;
  const min = Math.min(...prices);
  if (min < 1_000) return `${String(min)}+`;
  const thousands = Math.round(min / 1_000);
  if (thousands < 1_000) return `${String(thousands)}k+`;
  return `${String(Math.round(min / 10_000) / 100)}m+`;
}
