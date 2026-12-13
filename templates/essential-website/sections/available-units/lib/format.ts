// Counts and sizes as the unit cards and the size filter print them. Prices are the
// template's (`@/lib/format`).

export function formatCount(value: number | null): string {
  return value === null ? "—" : new Intl.NumberFormat("en-US").format(value);
}

export function formatSqft(value: number | null): string {
  return `${formatCount(value)} sqft`;
}

export function formatSizeRange(low: number, high: number): string {
  if (low === high) return formatSqft(low);
  return `${formatSqft(low)} – ${formatSqft(high)}`;
}
