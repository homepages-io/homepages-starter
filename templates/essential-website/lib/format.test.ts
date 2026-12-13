import assert from "node:assert/strict";
import { test } from "node:test";

import { formatCompactPrice, formatCurrencyCompactPrice, formatPlainPrice, parsePriceAmount } from "./format";

void test("a price reads with either thousands separator, or as the compact form", () => {
  assert.equal(parsePriceAmount("$1,270,000"), 1_270_000);
  assert.equal(parsePriceAmount("1.270.000"), 1_270_000);
  assert.equal(parsePriceAmount("1.270.000,50"), 1_270_000.5);
  assert.equal(parsePriceAmount("1,250.75"), 1_250.75);
  assert.equal(parsePriceAmount("1,27M"), 1_270_000);
  assert.equal(parsePriceAmount("$5.65M"), 5_650_000);
  assert.equal(parsePriceAmount("950K"), 950_000);
  assert.equal(parsePriceAmount("2,5"), 2.5);
  assert.equal(parsePriceAmount(""), null);
});

void test("the hero's compact price: a comma groups the full figure, a decimal point the compacted one", () => {
  assert.equal(formatCompactPrice("9500"), "$9,500");
  assert.equal(formatCompactPrice("$210,000"), "$210K");
  assert.equal(formatCompactPrice("999600"), "$1M");
  assert.equal(formatCompactPrice("$1,270,000"), "$1.27M");
  assert.equal(formatCompactPrice("5650000"), "$5.65M");
  assert.equal(formatCompactPrice("2495000"), "$2.5M");
  assert.equal(formatCompactPrice("2000000"), "$2M");
  assert.equal(formatCompactPrice("1,27M"), "$1.27M");
});

void test("text that is not a price passes through, and an empty price is a dash", () => {
  assert.equal(formatCompactPrice("Sold"), "Sold");
  assert.equal(formatCurrencyCompactPrice("Reserved"), "Reserved");
  assert.equal(formatPlainPrice("$0"), "0");
  assert.equal(formatPlainPrice("  "), "—");
});

void test("the table's prices: plain thousands, and compact currency to one decimal", () => {
  assert.equal(formatPlainPrice("210000"), "210,000");
  assert.equal(formatCurrencyCompactPrice("1270000"), "$1.3M");
  assert.equal(formatCurrencyCompactPrice("949000"), "$949K");
  assert.equal(formatCurrencyCompactPrice("2000000"), "$2M");
});
