// The FAQ accordion's open row: at most one, the first open at rest, and the row the
// editor selects opened in its place. A click anywhere on a card toggles it.

export function getInitialOpenIndex(itemCount: number): number | null {
  return itemCount > 0 ? 0 : null;
}

/**
 * Whether a click on the card, not its header button, toggles it. The card stands aside
 * for a click inside its own controls (the header already toggled; a link navigates) and
 * for the mouseup ending a text selection: a reader copying the answer is not closing it.
 */
export function cardClickToggles({
  insideControl,
  hasSelection,
}: {
  insideControl: boolean;
  hasSelection: boolean;
}): boolean {
  return !insideControl && !hasSelection;
}

/** A click on the open row closes it; on any other row, opens that one instead. */
export function nextOpenIndex(current: number | null, clicked: number): number | null {
  if (!Number.isInteger(clicked) || clicked < 0) return current;
  return current === clicked ? null : clicked;
}

/** Selecting the list itself (no item) restores the resting row; an out-of-range item closes all. */
export function openIndexFromSelection({
  itemCount,
  itemIndex,
}: {
  itemCount: number;
  itemIndex: number | undefined;
}): number | null {
  if (itemIndex === undefined) return getInitialOpenIndex(itemCount);
  if (!Number.isInteger(itemIndex) || itemIndex < 0 || itemIndex >= itemCount) return null;
  return itemIndex;
}
