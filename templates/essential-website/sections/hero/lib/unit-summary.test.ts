import assert from "node:assert/strict";
import { test } from "node:test";

import { shortRoomLabel, type SummarizedUnit, summarizeUnits } from "./unit-summary";

const unit = (beds: number | null, baths: number | null, price: string | null, sqft: number | null = null): SummarizedUnit => ({
  beds,
  baths,
  price,
  sqft,
});

void test("summarizes a multi-unit building as a count, ranges and a starting price", () => {
  assert.deepEqual(
    summarizeUnits([
      unit(1, 1, "479000"),
      unit(2, 2, "749000"),
      unit(3, 2.5, "1425000"),
      unit(2, 4, "789000"),
    ]),
    { residences: "4 Residences", beds: "1-3 Bedrooms", baths: "1-4 Bathrooms", price: "$479K+", sqft: null },
  );
});

void test("collapses a range to one number, singular only for exactly one", () => {
  assert.deepEqual(
    summarizeUnits([unit(2, 1, "2450"), unit(2, 1, "2450")]),
    { residences: "2 Residences", beds: "2 Bedrooms", baths: "1 Bathroom", price: "$2,450", sqft: null },
  );
  assert.equal(summarizeUnits([unit(1, 1, null), unit(1, 1, null)]).beds, "1 Bedroom");
});

void test("a lone unit has no residence count", () => {
  assert.deepEqual(
    summarizeUnits([unit(1, 1, "479000")]),
    { residences: null, beds: "1 Bedroom", baths: "1 Bathroom", price: "$479K", sqft: null },
  );
});

void test("the starting price skips sold, leased and other non-numeric prices", () => {
  assert.equal(
    summarizeUnits([unit(1, 1, "Sold"), unit(2, 2, "Reserved"), unit(2, 2, "749000"), unit(3, 3, "1195000")]).price,
    "$749K+",
  );
  assert.equal(summarizeUnits([unit(1, 1, "Sold"), unit(1, 1, "749000")]).price, "$749K");
  assert.equal(summarizeUnits([unit(1, 1, "Leased"), unit(1, 1, "Call for price")]).price, null);
});

void test("rent prices follow the same compact formatting", () => {
  assert.equal(
    summarizeUnits([unit(2, 1.5, "2450"), unit(1, 1, "1950"), unit(1, 1, "Leased"), unit(3, 2, "3150")]).price,
    "$1,950+",
  );
});

void test("a studio reads as Studio, alone or at the bottom of a range", () => {
  assert.equal(summarizeUnits([unit(0, 1, null), unit(0, 1, null)]).beds, "Studio");
  assert.equal(summarizeUnits([unit(0, 1, null), unit(2, 1, null)]).beds, "Studio-2 Bedrooms");
});

void test("stats with no data are hidden", () => {
  assert.deepEqual(summarizeUnits([]), { residences: null, beds: null, baths: null, price: null, sqft: null });
  assert.equal(summarizeUnits([unit(null, null, null), unit(2, null, null)]).baths, null);
});

void test("the square feet read as a grouped range, skipping units without a size", () => {
  assert.equal(summarizeUnits([unit(3, 2.5, null, 2090)]).sqft, "2,090 Sq Ft");
  assert.equal(summarizeUnits([unit(1, 1, null, 760), unit(3, 2, null, 2090), unit(2, 2, null, null)]).sqft, "760-2,090 Sq Ft");
  assert.equal(summarizeUnits([unit(1, 1, null, null)]).sqft, null);
});

void test("a room stat's short spelling, for a tile too narrow for the full one", () => {
  assert.equal(shortRoomLabel("3 Bedrooms"), "3 Beds");
  assert.equal(shortRoomLabel("1 Bedroom"), "1 Bed");
  assert.equal(shortRoomLabel("Studio-2 Bedrooms"), "Studio-2 Beds");
  assert.equal(shortRoomLabel("2.5 Bathrooms"), "2.5 Baths");
  assert.equal(shortRoomLabel("1 Bathroom"), "1 Bath");
  assert.equal(shortRoomLabel("Studio"), null);
  assert.equal(shortRoomLabel("$5.65M"), null);
});
