// The price formatters. A price arrives as the listing's own text ("$1,270,000", "1.270.000",
// "1.27M"), so each formatter parses it first and returns the text unchanged when it is not a price.
// What they print is en-US: a comma groups thousands (1,270,000), a point marks a compacted
// figure's decimals ($1.27M), never the other way round.

const COMPACT_STEP = { K: 1_000, M: 1_000_000 } as const;

/** A price's amount, reading either thousands separator; null when the text is not a number. */
export function parsePriceAmount(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  // A compact listing price ("$1.27M", "1,27M", "950K"), its decimal mark either way.
  const compactMatch = /^\$?\s*(\d+(?:[.,]\d+)?)\s*([KM])$/i.exec(trimmed);
  if (compactMatch) {
    const figure = Number(compactMatch[1]!.replace(",", "."));
    const step = COMPACT_STEP[compactMatch[2]!.toUpperCase() as keyof typeof COMPACT_STEP];
    return Number.isFinite(figure) ? Math.round(figure * step) : null;
  }

  const hasComma = trimmed.includes(",");
  const hasDot = trimmed.includes(".");

  if (hasComma && hasDot) {
    const lastComma = trimmed.lastIndexOf(",");
    const lastDot = trimmed.lastIndexOf(".");
    if (lastDot > lastComma) {
      const parsed = Number(trimmed.replace(/,/g, ""));
      return Number.isFinite(parsed) ? parsed : null;
    }
    const parsed = Number(trimmed.replace(/\./g, "").replace(",", "."));
    return Number.isFinite(parsed) ? parsed : null;
  }

  if (hasComma) {
    const parts = trimmed.split(",");
    if (parts.length > 1 && parts.slice(1).every((part) => /^\d{3}$/.test(part.replace(/\D/g, "")))) {
      const parsed = Number(trimmed.replace(/,/g, "").replace(/\D/g, ""));
      return Number.isFinite(parsed) ? parsed : null;
    }
    const parsed = Number(trimmed.replace(",", ".").replace(/[^\d.]/g, ""));
    return Number.isFinite(parsed) ? parsed : null;
  }

  if (hasDot) {
    const parts = trimmed.split(".");
    if (parts.length > 1 && parts.slice(1).every((part) => /^\d{3}$/.test(part.replace(/\D/g, "")))) {
      const parsed = Number(trimmed.replace(/\./g, "").replace(/\D/g, ""));
      return Number.isFinite(parsed) ? parsed : null;
    }
    const parsed = Number(trimmed.replace(/[^\d.]/g, ""));
    return Number.isFinite(parsed) ? parsed : null;
  }

  const parsed = Number(trimmed.replace(/\D/g, ""));
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * The hero's compact price, with its currency: the full figure under 10,000 ("$9,500"),
 * whole thousands ("$210K"), then millions to two decimals with trailing zeros dropped
 * ("$1.27M", "$2.5M", "$2M").
 */
export function formatCompactPrice(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "—";

  const amount = parsePriceAmount(trimmed);
  if (amount === null || amount <= 0) return trimmed;

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: amount >= 1_000_000 ? 2 : 0,
    ...(amount >= 10_000 ? { notation: "compact" as const } : {}),
  }).format(amount);
}

/** Full amount without currency symbol — e.g. 210000 → "210,000" */
export function formatPlainPrice(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "—";

  const amount = parsePriceAmount(trimmed);
  if (amount === null || amount <= 0) return trimmed.replace(/^\$/, "");

  return new Intl.NumberFormat("en-US").format(amount);
}

/** Compact with currency symbol — e.g. 1270000 → "$1.3M" */
export function formatCurrencyCompactPrice(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "—";

  const amount = parsePriceAmount(trimmed);
  if (amount === null || amount <= 0) return trimmed;

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    // Explicit: Node's ICU otherwise pads to the bound ("$949.0K") where browsers print
    // "$949K", and the unit summary's island then fails hydration and re-renders.
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  }).format(amount);
}
