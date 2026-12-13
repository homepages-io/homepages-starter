import assert from "node:assert/strict";
import { test } from "node:test";

import { CARD_MAX, drawnPlans, floorLabel, placeLimit, planBox, planOrientation, planRatio, plansLayout, rightCase, rowHeight } from "./plan-layout";

void test("a plan starts the floor plans, whatever the places found", () => {
  assert.equal(rightCase(true, 0), "floor-plans");
  assert.equal(rightCase(true, 12), "floor-plans");
});

void test("with no plan the map starts on cards up to nine places, on rows past them", () => {
  assert.equal(rightCase(false, 0), "few-places");
  assert.equal(rightCase(false, CARD_MAX), "few-places");
  assert.equal(rightCase(false, CARD_MAX + 1), "many-places");
  assert.equal(rightCase(false, 12), "many-places");
});

void test("cards draw nine places, rows twelve", () => {
  assert.equal(placeLimit("few-places"), 9);
  assert.equal(placeLimit("many-places"), 12);
});

void test("the plans page lays out one unit alone and several as rows", () => {
  assert.equal(plansLayout(0), "unit");
  assert.equal(plansLayout(1), "unit");
  assert.equal(plansLayout(2), "units");
  assert.equal(plansLayout(11), "units");
});

void test("the rows draw the first plan of the first three units that have one", () => {
  assert.deepEqual(drawnPlans("units", [2, 1, 0, 1, 3]), [
    { unit: 0, plan: 0 },
    { unit: 1, plan: 0 },
    { unit: 3, plan: 0 },
  ]);
  assert.deepEqual(drawnPlans("units", [1, 0]), [{ unit: 0, plan: 0 }]);
});

void test("one unit draws its first two plans, or its one", () => {
  assert.deepEqual(drawnPlans("unit", [3]), [
    { unit: 0, plan: 0 },
    { unit: 0, plan: 1 },
  ]);
  assert.deepEqual(drawnPlans("unit", [1]), [{ unit: 0, plan: 0 }]);
  assert.deepEqual(drawnPlans("unit", [0]), []);
  assert.deepEqual(drawnPlans("unit", []), []);
});

void test("rows share the room above the banner, 15 apart", () => {
  assert.equal(rowHeight(3), 200);
  assert.equal(rowHeight(2), 307.5);
  assert.equal(rowHeight(1), 307.5);
});

void test("each plan box takes its layout's room", () => {
  assert.deepEqual(planBox("units", 3), { width: 303, height: 168 });
  assert.deepEqual(planBox("units", 2), { width: 303, height: 275.5 });
  assert.deepEqual(planBox("unit", 1), { width: 500, height: 515 });
  assert.deepEqual(planBox("unit", 2), { width: 500, height: 257.5 });
});

void test("a plan's ratio is its value's shown size, unknown where the value carries none", () => {
  assert.equal(planRatio({ width: 373, height: 1495 }), 1495 / 373);
  assert.equal(planRatio({ width: null, height: null }), null);
  assert.equal(planRatio(null), null);
});

void test("a plan turns only when turning draws it meaningfully larger in its box", () => {
  const row = 168 / 303;
  const pair = 257.5 / 500;
  const tallRow = 275.5 / 303;
  const whole = 515 / 500;
  // Far taller than wide: turned in every wide box, upright in a near-square one.
  assert.equal(planOrientation(1495 / 373, row), "turned");
  assert.equal(planOrientation(1495 / 373, pair), "turned");
  assert.equal(planOrientation(1495 / 373, whole), "upright");
  // Near square: a quarter turn gains a few percent, so it stays upright.
  assert.equal(planOrientation(1.02, row), "upright");
  assert.equal(planOrientation(1.1, pair), "upright");
  // Wide plans never turn in a wide box.
  assert.equal(planOrientation(1640 / 2360, row), "upright");
  // A box near square gains nothing from turning a plan a little taller than wide.
  assert.equal(planOrientation(1.4, tallRow), "upright");
  // A wide plan in a box taller than wide turns to run its length down the box.
  assert.equal(planOrientation(0.4, 1.6), "turned");
  assert.equal(planOrientation(null, row), null);
});

void test("the floor pill names a numbered floor, a span of floors, or a named one as printed", () => {
  assert.equal(floorLabel("3"), "Floor 3");
  assert.equal(floorLabel("5 to 6"), "Floors 5 to 6");
  assert.equal(floorLabel("PH"), "PH");
  assert.equal(floorLabel("Ground"), "Ground");
  assert.equal(floorLabel(" "), null);
  assert.equal(floorLabel(null), null);
});
