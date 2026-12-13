import assert from "node:assert/strict";
import { test } from "node:test";

import { abbreviateStreet } from "./abbreviate-street";

void test("abbreviates a pre-directional and the street type", () => {
  assert.equal(abbreviateStreet("13770 North 78th Street"), "13770 N 78th St");
  assert.equal(abbreviateStreet("414 South Main Street"), "414 S Main St");
  assert.equal(abbreviateStreet("2200 Northwest Lovejoy Boulevard"), "2200 NW Lovejoy Blvd");
});

void test("abbreviates a post-directional after the type", () => {
  assert.equal(abbreviateStreet("1600 Pennsylvania Avenue Northwest"), "1600 Pennsylvania Ave NW");
  assert.equal(abbreviateStreet("80 Main Street NW"), "80 Main St NW");
  assert.equal(abbreviateStreet("80 Main St. NW"), "80 Main St NW");
});

void test("a direction or type that is the street's name stays whole", () => {
  assert.equal(abbreviateStreet("100 North Street"), "100 North St");
  assert.equal(abbreviateStreet("12 Court"), "12 Court");
  assert.equal(abbreviateStreet("1 West"), "1 West");
  assert.equal(abbreviateStreet("1185 Avenue of the Americas"), "1185 Avenue of the Americas");
});

void test("leaves a street with no known type or direction as written", () => {
  assert.equal(abbreviateStreet("618 Twentieth"), "618 Twentieth");
  assert.equal(abbreviateStreet("1 Broadway"), "1 Broadway");
  assert.equal(abbreviateStreet("40 Main St"), "40 Main St");
});

void test("keeps the case of an all-caps address", () => {
  assert.equal(abbreviateStreet("13770 NORTH 78TH STREET"), "13770 N 78TH ST");
});

void test("keeps what follows a comma as written", () => {
  assert.equal(abbreviateStreet("318 West Sixth Street, Unit 4 North"), "318 W Sixth St, Unit 4 North");
});

void test("a property name without a house number is not an address", () => {
  assert.equal(abbreviateStreet("The Lane"), "The Lane");
  assert.equal(abbreviateStreet("One Park Avenue"), "One Park Avenue");
  assert.equal(abbreviateStreet(""), "");
});
