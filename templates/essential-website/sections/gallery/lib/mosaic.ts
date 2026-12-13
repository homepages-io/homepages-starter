// The full gallery's rhythm: one photo alone, then two side by side from `md` up, repeating.

/** The photos grouped into rows: a lone photo, then a pair, alternating; a short tail stays short. */
export function mosaicRows<T>(rows: readonly T[]): T[][] {
  const groups: T[][] = [];

  for (let index = 0; index < rows.length; ) {
    const size = groups.length % 2 === 0 ? 1 : 2;
    groups.push(rows.slice(index, index + size));
    index += size;
  }

  return groups;
}

/** A cell's `sizes`: a paired photo is half the sheet from `md` (48rem) up. */
export function cellSizes(paired: boolean): string {
  return paired ? "(min-width: 48rem) 50vw, 100vw" : "100vw";
}
