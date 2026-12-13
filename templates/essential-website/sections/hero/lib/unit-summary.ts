import { formatCompactPrice, parsePriceAmount } from "@/lib/format";
import { STUDIO } from "@/lib/room-count";

export interface SummarizedUnit {
  readonly beds: number | null;
  readonly baths: number | null;
  readonly price: string | null;
  readonly sqft: number | null;
}

/** The hero's stats row, summarized across the building's units; `null` hides a stat. */
export interface UnitSummary {
  readonly residences: string | null;
  readonly beds: string | null;
  readonly baths: string | null;
  readonly price: string | null;
  readonly sqft: string | null;
}

// A bare amount only ("479000", "$2,450"): "Sold", "Leased" or "Call for price" are
// states the agent typed in place of a price and must not count as the starting one.
const NUMERIC_PRICE = /^\$?\s*\d[\d.,]*$/;

function range(values: number[], format: (value: number) => string): string | null {
  if (values.length === 0) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  return min === max ? format(min) : `${format(min)}-${format(max)}`;
}

function roomStat(
  values: Array<number | null>,
  singular: string,
  plural: string,
  zero?: string,
): string | null {
  const present = values.filter((value): value is number => value !== null);
  const text = range(present, (value) => (value === 0 && zero ? zero : String(value)));
  if (text === null) return null;
  if (zero && Math.max(...present) === 0) return zero;
  const isOne = Math.min(...present) === 1 && Math.max(...present) === 1;
  return `${text} ${isOne ? singular : plural}`;
}

function areaStat(values: Array<number | null>): string | null {
  const present = values.filter((value): value is number => value !== null && value > 0);
  const text = range(present, (value) => new Intl.NumberFormat("en-US").format(value));
  return text === null ? null : `${text} Sq Ft`;
}

function startingPrice(prices: Array<string | null>): string | null {
  const amounts = prices
    .map((price) => (price !== null && NUMERIC_PRICE.test(price.trim()) ? parsePriceAmount(price) : null))
    .filter((amount): amount is number => amount !== null && amount > 0);
  if (amounts.length === 0) return null;
  const min = Math.min(...amounts);
  const formatted = formatCompactPrice(String(min));
  return new Set(amounts).size > 1 ? `${formatted}+` : formatted;
}

/**
 * Collapses a building's units into the hero stats: "11 Residences", "2-3 Bedrooms",
 * "2-4 Bathrooms", the lowest listed price with a "+" and "760-2,090 Sq Ft". A range
 * collapses to one number when every unit agrees, and a lone unit has no residence count.
 */
export function summarizeUnits(units: readonly SummarizedUnit[]): UnitSummary {
  return {
    residences: units.length > 1 ? `${units.length} Residences` : null,
    beds: roomStat(units.map((unit) => unit.beds), "Bedroom", "Bedrooms", STUDIO),
    baths: roomStat(units.map((unit) => unit.baths), "Bathroom", "Bathrooms"),
    price: startingPrice(units.map((unit) => unit.price)),
    sqft: areaStat(units.map((unit) => unit.sqft)),
  };
}

/**
 * A room stat's short spelling, for a tile too narrow for the full one: "2-3 Bedrooms" →
 * "2-3 Beds", "1 Bathroom" → "1 Bath"; null when the text names no room, so the tile
 * keeps its one spelling.
 */
export function shortRoomLabel(text: string): string | null {
  const short = text.replace(/\bBedroom(s?)\b/, "Bed$1").replace(/\bBathroom(s?)\b/, "Bath$1");
  return short === text ? null : short;
}
