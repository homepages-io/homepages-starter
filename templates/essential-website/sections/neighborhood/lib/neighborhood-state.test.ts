import assert from "node:assert/strict";
import { test } from "node:test";

import {
  clearActivePoi,
  getVisibleMapPlaces,
  INITIAL_NEIGHBORHOOD_STATE,
  type NeighborhoodState,
  openCategory,
  selectMapPoi,
} from "./neighborhood-state";

const categories = {
  cafes_restaurants: [{ id: "cafe" }],
  parks: [{ id: "park" }],
  arts_culture: [],
  shopping: [{ id: "shop" }],
  public_transportation: [],
};

const visibleIds = (state: NeighborhoodState): string[] =>
  getVisibleMapPlaces(categories, state.category, state.activePoiId, state.categoryFilterApplied).map(({ place }) => place.id);

void test("the first load shows the same pins as picking the first category, in either layout", () => {
  for (const open of [false, true]) {
    const initial = { ...INITIAL_NEIGHBORHOOD_STATE, categoryDropdownOpen: open };
    assert.deepEqual(visibleIds(initial), visibleIds(openCategory(initial, "cafes_restaurants")));
    assert.deepEqual(visibleIds(initial), ["cafe"]);
  }
});

void test("with no filter applied every category's pins show, until a place of the active one opens", () => {
  const unfiltered = { ...INITIAL_NEIGHBORHOOD_STATE, categoryFilterApplied: false };
  assert.deepEqual(visibleIds(unfiltered), ["cafe", "park", "shop"]);
  assert.deepEqual(visibleIds({ ...unfiltered, activePoiId: "cafe" }), ["cafe"]);
});

void test("a pin clicked in another category moves the panel there and closes the desktop list", () => {
  const open = { ...INITIAL_NEIGHBORHOOD_STATE, categoryDropdownOpen: true };
  assert.deepEqual(selectMapPoi(open, "parks", "park", true), {
    ...open,
    category: "parks",
    categoryDropdownOpen: false,
    activePoiId: "park",
  });
  assert.equal(selectMapPoi(open, "cafes_restaurants", "cafe", true).categoryDropdownOpen, true);
  assert.equal(selectMapPoi(open, "cafes_restaurants", "cafe", false).categoryDropdownOpen, false);
});

void test("closing the place card keeps the category and its list open", () => {
  const open = { ...INITIAL_NEIGHBORHOOD_STATE, categoryDropdownOpen: true, activePoiId: "cafe" };
  assert.deepEqual(clearActivePoi(open), { ...open, activePoiId: null });
  assert.equal(clearActivePoi(INITIAL_NEIGHBORHOOD_STATE), INITIAL_NEIGHBORHOOD_STATE);
});
