import assert from "node:assert/strict";
import { test } from "node:test";

import { formatBedroomCount, roomCountNoun, STUDIO } from "./room-count";

void test("a unit with no bedroom is a studio, never 0 Bedroom", () => {
  assert.equal(STUDIO, "Studio");
  assert.equal(formatBedroomCount(0), "Studio");
  assert.equal(roomCountNoun(0, "Bedroom", "Bedrooms", { studio: true }), null);
});

void test("one bedroom is singular, two and up plural", () => {
  assert.equal(formatBedroomCount(1), "1");
  assert.equal(formatBedroomCount(2), "2");
  assert.equal(roomCountNoun(1, "Bedroom", "Bedrooms", { studio: true }), "Bedroom");
  assert.equal(roomCountNoun(2, "Bedroom", "Bedrooms", { studio: true }), "Bedrooms");
  assert.equal(roomCountNoun(3, "Bedroom", "Bedrooms", { studio: true }), "Bedrooms");
});

void test("an unknown count prints a dash and the plural noun", () => {
  assert.equal(formatBedroomCount(null), "—");
  assert.equal(roomCountNoun(null, "Bedroom", "Bedrooms", { studio: true }), "Bedrooms");
});

void test("bathrooms keep their count at zero and read singular below two", () => {
  assert.equal(roomCountNoun(0, "Bathroom", "Bathrooms"), "Bathroom");
  assert.equal(roomCountNoun(1, "Bathroom", "Bathrooms"), "Bathroom");
  assert.equal(roomCountNoun(1.5, "Bathroom", "Bathrooms"), "Bathroom");
  assert.equal(roomCountNoun(2, "Bathroom", "Bathrooms"), "Bathrooms");
  assert.equal(roomCountNoun(null, "Bathroom", "Bathrooms"), "Bathrooms");
});
