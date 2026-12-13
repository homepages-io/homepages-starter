import assert from "node:assert/strict";
import { test } from "node:test";

import {
  countActiveUnitFilters,
  deriveBathroomSteps,
  deriveBedroomSteps,
  formatThresholdSteps,
  matchesUnitFilters,
  resetAllUnitFilters,
  resetUnitFilter,
} from "./unit-filters";
import { deriveSizeRange } from "./size-range";

void test("derives distinct positive bedroom steps and hides uniform or empty facets", () => {
  assert.deepEqual(deriveBedroomSteps([null, undefined, 0, 1, 1, 3, Number.NaN, Infinity, -1, 1.5]), [1, 3]);
  assert.deepEqual(deriveBedroomSteps([2, 2]), []);
  assert.deepEqual(deriveBedroomSteps([null, null]), []);
  assert.deepEqual(deriveBedroomSteps([2, null]), [2]);
});

void test("ceil bathroom counts before deriving ascending steps", () => {
  assert.deepEqual(deriveBathroomSteps([null, 0, 1, 1.2, 2.5, 2.5, 3, Infinity, -1]), [1, 2, 3]);
  assert.deepEqual(deriveBathroomSteps([2.5, 3]), []);
  assert.deepEqual(deriveBathroomSteps([2.5, 2]), [2, 3]);
});

void test("marks only the final displayed threshold step with plus", () => {
  assert.deepEqual(formatThresholdSteps([1, 2, 4]), [
    { value: 1, label: "1" },
    { value: 2, label: "2" },
    { value: 4, label: "4+" },
  ]);
  assert.deepEqual(formatThresholdSteps([]), []);
});

void test("matches combined minimum counts and inclusive size interval", () => {
  const filters = {
    bedroomMin: 2,
    bathroomMin: 3,
    size: { min: 800, max: 1_200 },
  };
  const bounds = { min: 700, max: 1_500 };

  assert.equal(matchesUnitFilters({ beds: 2, baths: 2.5, sqft: 800 }, filters, bounds), true);
  assert.equal(matchesUnitFilters({ beds: 2, baths: 2.5, sqft: 1_200 }, filters, bounds), true);
  assert.equal(matchesUnitFilters({ beds: 3, baths: 4, sqft: 900 }, filters, bounds), true);
  assert.equal(matchesUnitFilters({ beds: 1, baths: 3, sqft: 900 }, filters, bounds), false);
  assert.equal(matchesUnitFilters({ beds: 2, baths: 1.9, sqft: 900 }, filters, bounds), false);
  assert.equal(matchesUnitFilters({ beds: 2, baths: 3, sqft: 1_201 }, filters, bounds), false);
  assert.equal(matchesUnitFilters({ beds: 2, baths: 3, sqft: null }, filters, bounds), false);
  assert.equal(matchesUnitFilters(
    { beds: 3, baths: 3.5, sqft: null },
    { bedroomMin: 3, bathroomMin: 4, size: null },
    bounds,
  ), true);
});

void test("treats missing and invalid counts as zero and excludes missing size only while narrowed", () => {
  const filters = { bedroomMin: 1, bathroomMin: 1, size: null };
  const bounds = { min: 600, max: 1_000 };

  assert.equal(matchesUnitFilters({ beds: null, baths: undefined, sqft: null }, filters, bounds), false);
  assert.equal(matchesUnitFilters({ beds: Number.NaN, baths: Infinity, sqft: null }, filters, bounds), false);
  assert.equal(matchesUnitFilters({ beds: 1, baths: 1, sqft: null }, filters, bounds), true);
  assert.equal(matchesUnitFilters({ beds: 1, baths: 1, sqft: null }, { ...filters, size: { ...bounds } }, bounds), true);
});

void test("counts three facets and resets one or all facets", () => {
  const bounds = { min: 700, max: 1_500 };
  const filters = { bedroomMin: 2, bathroomMin: 3, size: { min: 800, max: 1_200 } };

  assert.equal(countActiveUnitFilters(filters, bounds), 3);
  assert.deepEqual(resetUnitFilter(filters, "bathroomMin"), {
    bedroomMin: 2,
    bathroomMin: null,
    size: { min: 800, max: 1_200 },
  });
  assert.equal(countActiveUnitFilters(resetUnitFilter(filters, "size"), bounds), 2);
  assert.equal(countActiveUnitFilters({ ...filters, size: { ...bounds } }, bounds), 2);
  assert.deepEqual(resetAllUnitFilters(), { bedroomMin: null, bathroomMin: null, size: null });
  assert.equal(countActiveUnitFilters(resetAllUnitFilters(), bounds), 0);
});

void test("keeps full-data size bounds stable when bedroom and bathroom filters narrow rows", () => {
  const units = [
    { beds: 1, baths: 2, sqft: 700 },
    { beds: 2, baths: 3, sqft: 1_300 },
    { beds: 3, baths: 3.5, sqft: 1_500 },
    { beds: 3, baths: 4, sqft: null },
  ];
  const fullBounds = deriveSizeRange(units.map((unit) => unit.sqft));
  const filters = { bedroomMin: 2, bathroomMin: 3, size: { min: 700, max: 1_500 } };
  const matches = units.filter((unit) => matchesUnitFilters(unit, filters, fullBounds));

  assert.deepEqual(fullBounds, { min: 700, max: 1_500 });
  assert.deepEqual(matches, units.slice(1));
  assert.equal(countActiveUnitFilters(filters, fullBounds), 2);
});
