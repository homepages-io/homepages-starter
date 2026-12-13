// The category panel's state machine. NeighborhoodExplorer owns it and broadcasts every
// change; NeighborhoodMap follows it (./map-events.ts), so both read the same transitions.

import type { PoiValue } from "@homepages/concrete";

export type NeighborhoodCategory =
  | "cafes_restaurants"
  | "parks"
  | "arts_culture"
  | "shopping"
  | "public_transportation";

export type NeighborhoodState = {
  category: NeighborhoodCategory;
  categoryDropdownOpen: boolean;
  categoryFilterApplied: boolean;
  activePoiId: string | null;
};

export const NEIGHBORHOOD_CATEGORY_ORDER: readonly NeighborhoodCategory[] = [
  "cafes_restaurants",
  "parks",
  "arts_culture",
  "shopping",
  "public_transportation",
];

/** Tailwind's `lg`: the accordion panel over the map from here up, the category carousel below. */
export const NEIGHBORHOOD_DESKTOP_BREAKPOINT = 1024;

export function isDesktopNeighborhoodLayout(viewportWidth: number): boolean {
  return viewportWidth >= NEIGHBORHOOD_DESKTOP_BREAKPOINT;
}

/** The served state: every list closed, which the explorer opens for the first category
 *  once it measures the accordion layout. The category filter starts applied so the first
 *  load shows exactly what picking that category shows: only its pins, framed by its fit. */
export const INITIAL_NEIGHBORHOOD_STATE: NeighborhoodState = {
  category: "cafes_restaurants",
  categoryDropdownOpen: false,
  categoryFilterApplied: true,
  activePoiId: null,
};

export function toggleCategoryDropdown(state: NeighborhoodState): NeighborhoodState {
  return { ...state, categoryDropdownOpen: !state.categoryDropdownOpen, activePoiId: null };
}

/** Selecting the open place again closes its card. */
export function selectPoi(state: NeighborhoodState, poiId: PoiValue["id"], keepCategoryOpen = false): NeighborhoodState {
  return {
    ...state,
    categoryDropdownOpen: keepCategoryOpen,
    activePoiId: state.activePoiId === poiId ? null : poiId,
  };
}

/** A pin clicked on the map: its category becomes the panel's, and the desktop list stays
 *  open only when it was already showing that category. */
export function selectMapPoi(
  state: NeighborhoodState,
  category: NeighborhoodCategory,
  poiId: PoiValue["id"],
  desktopLayout: boolean,
): NeighborhoodState {
  return selectPoi(
    {
      ...state,
      category,
      categoryFilterApplied: state.categoryFilterApplied || category !== state.category,
    },
    poiId,
    desktopLayout && state.category === category && state.categoryDropdownOpen,
  );
}

export function openCategory(state: NeighborhoodState, category: NeighborhoodCategory): NeighborhoodState {
  return {
    ...state,
    category,
    categoryDropdownOpen: true,
    categoryFilterApplied: state.categoryFilterApplied || category !== state.category,
    activePoiId: null,
  };
}

/** Closes the place card only; the category list keeps its open state. */
export function clearActivePoi(state: NeighborhoodState): NeighborhoodState {
  return state.activePoiId === null ? state : { ...state, activePoiId: null };
}

export function closeNeighborhoodOverlays(state: NeighborhoodState): NeighborhoodState {
  return { ...state, categoryDropdownOpen: false, activePoiId: null };
}

/** The pins the map draws: every category's until a category filter applies (or one of
 *  the active category's places is open), then the active category's alone. */
export function getVisibleMapPlaces<T extends { id: string }>(
  categories: Readonly<Record<NeighborhoodCategory, readonly T[]>>,
  activeCategory: NeighborhoodCategory,
  activePoiId: string | null,
  categoryFilterApplied = false,
): Array<{ category: NeighborhoodCategory; place: T }> {
  const allPlaces = NEIGHBORHOOD_CATEGORY_ORDER.flatMap((category) =>
    categories[category].map((place) => ({ category, place })),
  );

  const hasActivePlace = activePoiId !== null && categories[activeCategory].some((place) => place.id === activePoiId);

  return !categoryFilterApplied && !hasActivePlace
    ? allPlaces
    : allPlaces.filter(({ category }) => category === activeCategory);
}
