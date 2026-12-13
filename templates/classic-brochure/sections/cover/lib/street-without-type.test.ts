import assert from "node:assert/strict";
import { test } from "node:test";

import { streetWithoutType } from "./street-without-type";

void test("the short street drops only the last street type, keeping a number and a name", () => {
  assert.equal(streetWithoutType("27 Linden Lane"), "27 Linden");
  assert.equal(streetWithoutType("2641 North Sawyer Avenue"), "2641 North Sawyer");
  assert.equal(streetWithoutType("1321 5th Avenue North"), "1321 5th");
  assert.equal(streetWithoutType("431 Belmont Ave. E"), "431 Belmont");
  assert.equal(streetWithoutType("101 Queensway"), "101 Queensway");
  assert.equal(streetWithoutType("12 Avenue Rd"), "12 Avenue");
  assert.equal(streetWithoutType("12 Lane"), "12 Lane");
  assert.equal(streetWithoutType(null), "");
  assert.equal(streetWithoutType("   "), "");
});
