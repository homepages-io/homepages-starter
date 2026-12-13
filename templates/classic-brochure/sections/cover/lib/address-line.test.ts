import assert from "node:assert/strict";
import { test } from "node:test";

import { coverAddressLine } from "./address-line";

void test("the street and its locality, joined by a middle dot", () => {
  assert.equal(coverAddressLine({ street: "618 20th Street", city: "San Francisco", state: "CA" }), "618 20th Street · San Francisco, CA");
});

void test("a missing part drops with its separator", () => {
  assert.equal(coverAddressLine({ street: "618 20th Street", city: null, state: "CA" }), "618 20th Street · CA");
  assert.equal(coverAddressLine({ street: " ", city: "Auburn", state: "ME" }), "Auburn, ME");
  assert.equal(coverAddressLine({ street: "314 North Auburn Road" }), "314 North Auburn Road");
});

void test("nothing to print reads as empty", () => {
  assert.equal(coverAddressLine(null), null);
  assert.equal(coverAddressLine({ street: "", city: "", state: null }), null);
});
