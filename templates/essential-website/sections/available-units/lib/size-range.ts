export type SizeRange = {
  min: number;
  max: number;
};

/** Round sizes the slider snaps to between the units' own smallest and largest. */
const SIZE_SNAP_BOUNDARIES = [750, 1_000, 1_250, 1_500, 2_000, 2_500, 3_000, 4_000] as const;

export function deriveSizeRange(values: Array<number | null | undefined>): SizeRange | null {
  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;

  for (const value of values) {
    if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) continue;
    min = Math.min(min, value);
    max = Math.max(max, value);
  }

  return Number.isFinite(min) && Number.isFinite(max) ? { min, max } : null;
}

export function hasUsableSizeRange(range: SizeRange | null): range is SizeRange {
  return range !== null && range.max > range.min;
}

export function matchesSizeFilter(
  size: number | null,
  min: number | null,
  max: number | null,
  bounds: SizeRange | null,
): boolean {
  if (!hasUsableSizeRange(bounds)) return true;

  const low = Math.min(bounds.max, Math.max(bounds.min, min ?? bounds.min));
  const high = Math.max(low, Math.min(bounds.max, Math.max(bounds.min, max ?? bounds.max)));
  if (low === bounds.min && high === bounds.max) return true;
  return typeof size === "number" && Number.isFinite(size) && size >= low && size <= high;
}

export function deriveSizeSnapPoints(bounds: SizeRange | null): number[] {
  if (!hasUsableSizeRange(bounds)) return [];

  return [
    bounds.min,
    ...SIZE_SNAP_BOUNDARIES.filter((value) => value > bounds.min && value < bounds.max),
    bounds.max,
  ];
}

export function stepSizeSnapValue(
  current: number,
  direction: -1 | 1,
  thumb: "min" | "max",
  otherValue: number,
  bounds: SizeRange | null,
): number {
  if (!hasUsableSizeRange(bounds)) return current;

  const other = Number.isFinite(otherValue)
    ? Math.min(bounds.max, Math.max(bounds.min, otherValue))
    : thumb === "min" ? bounds.max : bounds.min;
  const allowed = deriveSizeSnapPoints(bounds).filter((point) => (
    thumb === "min" ? point <= other : point >= other
  ));

  if (direction > 0) return allowed.find((point) => point > current) ?? current;
  return [...allowed].reverse().find((point) => point < current) ?? current;
}
