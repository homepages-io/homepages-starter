// The residence filters: bedroom and bathroom minimums offered only where the units
// differ, plus the size range (./size-range.ts), and the labels their chips read.

import { formatSizeRange } from "./format";
import { hasUsableSizeRange, matchesSizeFilter, type SizeRange } from "./size-range";

export type UnitFilterState = {
  bedroomMin: number | null;
  bathroomMin: number | null;
  size: SizeRange | null;
};

export type UnitFilterFacet = keyof UnitFilterState;

/** A filter control as the visitor sees it: one chip, popover and fieldset each. */
export type FilterGroup = "bedrooms" | "bathrooms" | "size";

export type UnitFilterValues = {
  beds: number | null | undefined;
  baths: number | null | undefined;
  sqft: number | null | undefined;
};

export const EMPTY_UNIT_FILTERS: UnitFilterState = {
  bedroomMin: null,
  bathroomMin: null,
  size: null,
};

const GROUP_FACETS: Record<FilterGroup, UnitFilterFacet> = {
  bedrooms: "bedroomMin",
  bathrooms: "bathroomMin",
  size: "size",
};

function bedroomCount(value: number | null | undefined): number {
  return typeof value === "number" && Number.isFinite(value) && Number.isInteger(value) && value >= 0
    ? value
    : 0;
}

function bathroomCount(value: number | null | undefined): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? Math.ceil(value)
    : 0;
}

function validMinimum(value: number | null): number | null {
  return typeof value === "number" && Number.isFinite(value) && value >= 1 ? value : null;
}

/** The distinct counts of one at least, ascending; none when every unit has the same count. */
function deriveCountSteps(
  values: Array<number | null | undefined>,
  normalize: (value: number | null | undefined) => number,
): number[] {
  const counts = values.map(normalize);
  if (new Set(counts).size < 2) return [];

  return [...new Set(counts.filter((value) => value >= 1))].sort((a, b) => a - b);
}

export function deriveBedroomSteps(values: Array<number | null | undefined>): number[] {
  return deriveCountSteps(values, bedroomCount);
}

/** A half bath counts as a whole one: 2.5 baths sits on the 3 step. */
export function deriveBathroomSteps(values: Array<number | null | undefined>): number[] {
  return deriveCountSteps(values, bathroomCount);
}

export function formatThresholdSteps(steps: number[]): Array<{ value: number; label: string }> {
  return steps.map((value, index) => ({
    value,
    label: `${value}${index === steps.length - 1 ? "+" : ""}`,
  }));
}

export function matchesUnitFilters(
  values: UnitFilterValues,
  filters: UnitFilterState,
  sizeBounds: SizeRange | null,
): boolean {
  const bedroomMin = validMinimum(filters.bedroomMin);
  if (bedroomMin !== null && bedroomCount(values.beds) < bedroomMin) return false;

  const bathroomMin = validMinimum(filters.bathroomMin);
  if (bathroomMin !== null && bathroomCount(values.baths) < bathroomMin) return false;

  return matchesSizeFilter(
    values.sqft ?? null,
    filters.size?.min ?? null,
    filters.size?.max ?? null,
    sizeBounds,
  );
}

function isSizeFilterActive(size: SizeRange | null, bounds: SizeRange | null): boolean {
  if (!size || !hasUsableSizeRange(bounds)) return false;

  const low = Math.min(bounds.max, Math.max(bounds.min, size.min));
  const high = Math.max(low, Math.min(bounds.max, Math.max(bounds.min, size.max)));
  return low !== bounds.min || high !== bounds.max;
}

/** A size range spanning the full bounds is no filter, so it does not count. */
export function countActiveUnitFilters(filters: UnitFilterState, sizeBounds: SizeRange | null): number {
  return (
    Number(validMinimum(filters.bedroomMin) !== null) +
    Number(validMinimum(filters.bathroomMin) !== null) +
    Number(isSizeFilterActive(filters.size, sizeBounds))
  );
}

export function resetUnitFilter(filters: UnitFilterState, facet: UnitFilterFacet): UnitFilterState {
  return { ...filters, [facet]: null };
}

export function resetFilterGroup(filters: UnitFilterState, group: FilterGroup): UnitFilterState {
  return resetUnitFilter(filters, GROUP_FACETS[group]);
}

export function resetAllUnitFilters(): UnitFilterState {
  return { ...EMPTY_UNIT_FILTERS };
}

/** A count chip's label: its noun until set, then the span from the minimum to the top step. */
export function formatThresholdSummary(value: number | null, steps: number[], noun: string): string {
  if (value === null) return noun === "bedrooms" ? "Bedrooms" : "Bathrooms";
  const max = steps[steps.length - 1];
  const range = max !== undefined && max > value ? `${value}-${max}` : `${value}`;
  return `${range} ${noun}`;
}

export function formatSizeRangeSummary(filters: UnitFilterState, bounds: SizeRange | null): string {
  const selected = filters.size;
  if (!selected || !hasUsableSizeRange(bounds)) return "Size";
  if (selected.min <= bounds.min && selected.max >= bounds.max) return "Size";
  return formatSizeRange(selected.min, selected.max);
}
