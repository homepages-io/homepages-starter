import assert from "node:assert/strict";
import { test } from "node:test";

import { priceFrom, rangeOf } from "./unit-figures";

void test("rangeOf spans min to max, collapses an equal pair, skips a missing figure", () => {
  assert.equal(rangeOf([1, 3, 2]), "1–3");
  assert.equal(rangeOf([2, null, 2]), "2");
  assert.equal(rangeOf([null, null]), null);
  assert.equal(rangeOf([]), null);
});

void test("priceFrom compacts the lowest numeric price at each step", () => {
  assert.equal(priceFrom(["$1,250,000", "$1,900,000"]), "1.25m+");
  assert.equal(priceFrom(["$979,600", "Call for price"]), "980k+");
  assert.equal(priceFrom(["850"]), "850+");
  assert.equal(priceFrom(["Sold", null]), null);
});

void test("priceFrom rounds before it picks the step, so a near-million reads as one", () => {
  assert.equal(priceFrom(["999,499"]), "999k+");
  assert.equal(priceFrom(["999,500"]), "1m+");
  assert.equal(priceFrom(["999,999"]), "1m+");
});
