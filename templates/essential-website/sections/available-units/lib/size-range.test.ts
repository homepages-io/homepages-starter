import assert from "node:assert/strict";
import { test } from "node:test";

import {
  deriveSizeRange,
  deriveSizeSnapPoints,
  hasUsableSizeRange,
  matchesSizeFilter,
  stepSizeSnapValue,
} from "./size-range";

void test("derives size range from positive finite sqft values", () => {
  assert.deepEqual(deriveSizeRange([null, 811, 634, 1_212]), { min: 634, max: 1_212 });
});

void test("ignores missing and invalid sqft values", () => {
  assert.deepEqual(deriveSizeRange([null, undefined, Number.NaN, Infinity, 0, -12, 700]), {
    min: 700,
    max: 700,
  });
});

void test("returns null when no usable sqft values exist", () => {
  assert.equal(deriveSizeRange([null, Number.NaN, Infinity, 0, -1]), null);
});

void test("disables a range with no size variation", () => {
  assert.equal(hasUsableSizeRange(deriveSizeRange([700, 700])), false);
  assert.equal(hasUsableSizeRange(deriveSizeRange([634, 700])), true);
});

void test("filters inclusively in sqft and allows missing sizes until a range is selected", () => {
  const bounds = { min: 500, max: 1_200 };

  assert.equal(matchesSizeFilter(null, null, null, bounds), true);
  assert.equal(matchesSizeFilter(500, 500, 800, bounds), true);
  assert.equal(matchesSizeFilter(800, 500, 800, bounds), true);
  assert.equal(matchesSizeFilter(801, 500, 800, bounds), false);
  assert.equal(matchesSizeFilter(null, 500, 800, bounds), false);
});

void test("ignores a size filter when the residence list has no usable range", () => {
  assert.equal(matchesSizeFilter(null, 500, 800, null), true);
  assert.equal(matchesSizeFilter(700, 500, 800, { min: 700, max: 700 }), true);
});

void test("builds size snap ladder from full-data bounds and exact endpoints", () => {
  assert.deepEqual(deriveSizeSnapPoints({ min: 742, max: 2_240 }), [
    742, 750, 1_000, 1_250, 1_500, 2_000, 2_240,
  ]);
  assert.deepEqual(deriveSizeSnapPoints({ min: 1_000, max: 1_500 }), [1_000, 1_250, 1_500]);
  assert.deepEqual(deriveSizeSnapPoints({ min: 700, max: 700 }), []);
  assert.deepEqual(deriveSizeSnapPoints(null), []);
});

void test("steps size thumbs along the ladder without crossing the other thumb", () => {
  const bounds = { min: 742, max: 2_240 };

  assert.equal(stepSizeSnapValue(742, 1, "min", 2_240, bounds), 750);
  assert.equal(stepSizeSnapValue(750, 1, "min", 900, bounds), 750);
  assert.equal(stepSizeSnapValue(2_240, -1, "max", 742, bounds), 2_000);
  assert.equal(stepSizeSnapValue(1_500, -1, "max", 1_500, bounds), 1_500);
  assert.equal(stepSizeSnapValue(742, -1, "min", 2_240, bounds), 742);
});
