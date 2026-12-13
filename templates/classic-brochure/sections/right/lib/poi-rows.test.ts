import assert from "node:assert/strict";
import { test } from "node:test";

import { distanceFigure, distancePhrase, isMappable, placeNumber } from "./poi-rows";

void test("a walkable place prints whole minutes on foot, never below one", () => {
  assert.equal(distancePhrase(480), "6 min walk");
  assert.equal(distancePhrase(20), "1 min walk");
  assert.deepEqual(distanceFigure(480), { figure: "6", unit: "min" });
});

void test("past a twenty-minute walk a place prints in miles, to a tenth", () => {
  assert.equal(distancePhrase(1600), "20 min walk");
  assert.equal(distancePhrase(1672), "1.0 mi");
  assert.deepEqual(distanceFigure(11902), { figure: "7.4", unit: "mi" });
});

void test("no distance prints nothing", () => {
  assert.equal(distancePhrase(null), null);
  assert.equal(distanceFigure(undefined), null);
  assert.equal(distancePhrase(-5), null);
});

void test("a row's number is two digits from one", () => {
  assert.equal(placeNumber(0), "01");
  assert.equal(placeNumber(11), "12");
});

void test("only a place with both coordinates is pinned", () => {
  assert.equal(isMappable({ lat: 37.7, lng: -122.4 }), true);
  assert.equal(isMappable({ lat: 37.7, lng: null }), false);
  assert.equal(isMappable({}), false);
});
