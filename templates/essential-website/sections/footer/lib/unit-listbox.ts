// The lead form's unit listbox as a reducer over one state: open, the highlighted option
// and the chosen one. Highlight indexes wrap; with no options the listbox never opens.
export type UnitListboxState = {
  open: boolean;
  highlightedIndex: number;
  selectedIndex: number | null;
};

export const INITIAL_UNIT_LISTBOX_STATE: UnitListboxState = {
  open: false,
  highlightedIndex: 0,
  selectedIndex: null,
};

function wrapIndex(index: number, optionCount: number): number {
  if (optionCount <= 0) return 0;
  return ((index % optionCount) + optionCount) % optionCount;
}

function openUnitListbox(state: UnitListboxState, optionCount: number): UnitListboxState {
  if (optionCount <= 0) return { ...state, open: false };
  return {
    ...state,
    open: true,
    highlightedIndex: state.selectedIndex ?? 0,
  };
}

/**
 * The listbox opened onto the unit row the editor selected (`itemIndex` undefined: the
 * list itself, so the first). Returns `null` for an index that is not a row here.
 */
export function revealUnitFromSelection(
  optionCount: number,
  itemIndex: number | undefined,
): Pick<UnitListboxState, "open" | "highlightedIndex"> | null {
  if (optionCount <= 0) return { open: false, highlightedIndex: 0 };
  if (itemIndex === undefined) return { open: true, highlightedIndex: 0 };
  if (!Number.isInteger(itemIndex) || itemIndex < 0 || itemIndex >= optionCount) return null;
  return { open: true, highlightedIndex: itemIndex };
}

function closeUnitListbox(state: UnitListboxState): UnitListboxState {
  return { ...state, open: false };
}

export function toggleUnitListbox(state: UnitListboxState, optionCount: number): UnitListboxState {
  return state.open ? closeUnitListbox(state) : openUnitListbox(state, optionCount);
}

function highlightUnit(
  state: UnitListboxState,
  optionCount: number,
  index: number,
): UnitListboxState {
  if (!state.open || optionCount <= 0) return state;
  return { ...state, highlightedIndex: wrapIndex(index, optionCount) };
}

function moveUnitHighlight(
  state: UnitListboxState,
  optionCount: number,
  delta: number,
): UnitListboxState {
  return highlightUnit(state, optionCount, state.highlightedIndex + delta);
}

export function selectUnit(state: UnitListboxState, optionCount: number, index: number): UnitListboxState {
  if (optionCount <= 0) return state;
  const selectedIndex = wrapIndex(index, optionCount);
  return {
    ...state,
    open: false,
    selectedIndex,
    highlightedIndex: selectedIndex,
  };
}

/** Chooses the unit whose label matches, ignoring case and outer space; no match leaves the state. */
export function selectUnitByLabel(
  state: UnitListboxState,
  labels: readonly string[],
  label: string,
): UnitListboxState {
  const needle = label.trim().toLowerCase();
  if (!needle || labels.length === 0) return state;
  const selectedIndex = labels.findIndex((item) => item.trim().toLowerCase() === needle);
  if (selectedIndex < 0) return state;
  return selectUnit(state, labels.length, selectedIndex);
}

function selectHighlightedUnit(state: UnitListboxState, optionCount: number): UnitListboxState {
  if (!state.open) return state;
  return selectUnit(state, optionCount, state.highlightedIndex);
}

export function handleUnitListboxKey(
  state: UnitListboxState,
  optionCount: number,
  key: string,
): UnitListboxState {
  if (optionCount <= 0) return state;

  switch (key) {
    case "ArrowDown":
      return state.open ? moveUnitHighlight(state, optionCount, 1) : openUnitListbox(state, optionCount);
    case "ArrowUp":
      return state.open ? moveUnitHighlight(state, optionCount, -1) : openUnitListbox(state, optionCount);
    case "Home":
      return highlightUnit(state, optionCount, 0);
    case "End":
      return highlightUnit(state, optionCount, optionCount - 1);
    case "Enter":
    case " ":
      return state.open
        ? selectHighlightedUnit(state, optionCount)
        : openUnitListbox(state, optionCount);
    case "Escape":
      return closeUnitListbox(state);
    default:
      return state;
  }
}

/** A unit's name, or its position when the row has none. */
export function unitLabel(name: string, index: number): string {
  return name || `Unit ${index + 1}`;
}
