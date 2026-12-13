import assert from "node:assert/strict";
import { test } from "node:test";

import { bannerText, FEATURE_ROWS, formatBeds, TABLE_ROWS, tableCase, tableLayout } from "./table-layout";

void test("past seven units start on the banner's table, two or more on the table alone, fewer on one home's description", () => {
  assert.deepEqual([0, 1, 2, 7, 8, 11].map(tableCase), ["single", "single", "few", "few", "many", "many"]);
});

void test("the few case sizes its table by the unit count: five rows, else seven, never the banner", () => {
  assert.equal(tableLayout("few", 0), "short");
  assert.equal(tableLayout("few", 1), "short");
  assert.equal(tableLayout("few", 5), "short");
  assert.equal(tableLayout("few", 6), "tall");
  assert.equal(tableLayout("few", 7), "tall");
  assert.equal(tableLayout("few", 11), "tall");
});

void test("the many case draws the banner's table whatever the units list holds", () => {
  assert.equal(tableLayout("many", 2), "linked");
  assert.equal(tableLayout("many", 11), "linked");
});

void test("the single case draws one home's layout whatever the units list holds", () => {
  assert.equal(tableLayout("single", 0), "home");
  assert.equal(tableLayout("single", 11), "home");
});

void test("the tables draw five, seven and five rows", () => {
  assert.deepEqual([TABLE_ROWS.short, TABLE_ROWS.tall, TABLE_ROWS.linked], [5, 7, 5]);
});

void test("the features draw eight rows for one home, six and four under the tables, eight under the banner's", () => {
  assert.deepEqual(FEATURE_ROWS, { home: 8, short: 6, tall: 4, linked: 8 });
});

void test("the banner states the design's line when the QR opens the property's site and an inquiry otherwise", () => {
  assert.equal(bannerText("https://618twentieth.example/", "618twentieth.example"), "Floor plans, availability, and current pricing at");
  assert.match(bannerText("https://littleriverrealty.example/", null), /^Inquire /);
  assert.match(bannerText("https://littleriverrealty.example/", "https://618twentieth.example/"), /^Inquire /);
  assert.match(bannerText(null, null), /^Inquire /);
  assert.match(bannerText("  ", "  "), /^Inquire /);
});

void test("no bedroom prints as a studio", () => {
  assert.equal(formatBeds(0), "Studio");
  assert.equal(formatBeds(3), "3");
});
