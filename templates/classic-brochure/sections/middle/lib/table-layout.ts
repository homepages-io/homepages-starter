import { linkLabel } from "../../back/lib/link";

/** The middle panel's three cases: one home's description, the table alone, or the table over the banner. */
export type TableCase = "single" | "few" | "many";

/** The case a unit count starts on: the banner's table past seven units, the table alone from two. The user may switch. */
export function tableCase(unitCount: number): TableCase {
  if (unitCount > 7) return "many";
  return unitCount > 1 ? "few" : "single";
}

/**
 * The middle panel's four layouts, named apart from the cases: one home, a table of up to
 * five rows, a table of seven, and five rows over the banner. The render derives them.
 */
export type TableLayout = "home" | "short" | "tall" | "linked";

/** The single case draws one home and the many case five rows over the banner; the few case sizes its table by its rows: up to 5, else 7. */
export function tableLayout(tableCase: TableCase, unitCount: number): TableLayout {
  if (tableCase === "single") return "home";
  if (tableCase === "many") return "linked";
  return unitCount <= 5 ? "short" : "tall";
}

/** How many table rows each layout draws: the banner's table sends the reader to the link for the rest. */
export const TABLE_ROWS: Readonly<Record<TableLayout, number>> = { home: 0, short: 5, tall: 7, linked: 5 };

/** How many feature rows each layout draws: what the space under its table holds. Each row carries its line except under the banner's table. */
export const FEATURE_ROWS: Readonly<Record<TableLayout, number>> = { home: 8, short: 6, tall: 4, linked: 8 };

/**
 * The banner's words before the link's host, which prints after them in the medium weight:
 * the design's line when the QR opens the property's own site, an inquiry when it opens
 * another, such as the agent's (or no link is set).
 */
export function bannerText(link: string | null | undefined, site: string | null | undefined): string {
  const host = linkLabel(link);
  return host !== null && host === linkLabel(site) ? "Floor plans, availability, and current pricing at" : "Inquire about floor plans, availability, and pricing at";
}

/** A unit's bedrooms as the table prints them: none is a studio. */
export function formatBeds(beds: number): string {
  return beds === 0 ? "Studio" : String(beds);
}
