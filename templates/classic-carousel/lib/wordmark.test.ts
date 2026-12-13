import assert from "node:assert/strict";
import { test } from "node:test";

import { bandCity, bandName, streetWordmark } from "./wordmark";

void test("streetWordmark drops the house number, a lettered or hyphenated one too", () => {
  assert.equal(streetWordmark("1112 Queensway"), "Queensway");
  assert.equal(streetWordmark("618B Twentieth"), "Twentieth");
  assert.equal(streetWordmark("11-15 Harbor Pointe"), "Harbor Pointe");
});

void test("streetWordmark keeps a street that is only a number", () => {
  assert.equal(streetWordmark("2290"), "2290");
  assert.equal(streetWordmark("  Main  "), "Main");
});

void test("bandName prefers the typeless street, then the street, then blank", () => {
  assert.equal(bandName({ street: "618 20th St", street_no_type: "618 20th" }), "20th");
  assert.equal(bandName({ street: "757 NE 85th Street" }), "NE 85th Street");
  assert.equal(bandName(null), "");
});

void test("bandCity trims, and a blank city is no city", () => {
  assert.equal(bandCity(" Royal Oak "), "Royal Oak");
  assert.equal(bandCity("  "), null);
  assert.equal(bandCity(null), null);
});
