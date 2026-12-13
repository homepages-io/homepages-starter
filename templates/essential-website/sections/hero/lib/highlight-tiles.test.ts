import assert from "node:assert/strict";
import { test } from "node:test";

import { type HighlightStat, placeHighlightTiles } from "./highlight-tiles";

const having = (...stats: HighlightStat[]): Record<HighlightStat, boolean> => ({
  residences: stats.includes("residences"),
  beds: stats.includes("beds"),
  baths: stats.includes("baths"),
  price: stats.includes("price"),
  sqft: stats.includes("sqft"),
});

void test("a building shows its count, bedrooms and price on mobile, and the bathrooms join from lg", () => {
  assert.deepEqual(placeHighlightTiles(having("residences", "beds", "baths", "price", "sqft")), {
    residences: "all",
    beds: "all",
    baths: "desktop",
    price: "all",
    sqft: "none",
  });
});

void test("a lone home shows bedrooms, bathrooms and price on every width", () => {
  assert.deepEqual(placeHighlightTiles(having("beds", "baths", "price", "sqft")), {
    residences: "none",
    beds: "all",
    baths: "all",
    price: "all",
    sqft: "none",
  });
});

void test("the square feet fill the third tile when a stat is missing", () => {
  assert.deepEqual(placeHighlightTiles(having("beds", "baths", "sqft")), {
    residences: "none",
    beds: "all",
    baths: "all",
    price: "none",
    sqft: "all",
  });
  assert.equal(placeHighlightTiles(having("beds", "price", "sqft")).sqft, "all");
  assert.equal(placeHighlightTiles(having("residences", "beds", "price", "sqft")).sqft, "none");
});

void test("nothing present draws nothing", () => {
  const none = placeHighlightTiles(having());
  assert.deepEqual(Object.values(none), ["none", "none", "none", "none", "none"]);
});
