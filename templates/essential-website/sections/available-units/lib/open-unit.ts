/** The visitor collapsed the open card. Stays closed until another card is opened. `null` means no choice yet and opens the first visible unit. */
export const CLOSED_OPEN_UNIT = "closed" as const;

export type RequestedOpenUnit = number | typeof CLOSED_OPEN_UNIT | null;

export function firstVisibleUnitIndex(rows: ReadonlyArray<{ index: number }>): number | null {
  return rows[0]?.index ?? null;
}

export function resolveOpenUnit(
  current: RequestedOpenUnit,
  visibleRows: ReadonlyArray<{ index: number }>,
): number | null {
  if (current === CLOSED_OPEN_UNIT) return null;
  if (current !== null && visibleRows.some((row) => row.index === current)) {
    return current;
  }
  return firstVisibleUnitIndex(visibleRows);
}

export function nextOpenUnit(current: number | null, clicked: number): RequestedOpenUnit {
  if (current === clicked) return CLOSED_OPEN_UNIT;
  return clicked;
}
