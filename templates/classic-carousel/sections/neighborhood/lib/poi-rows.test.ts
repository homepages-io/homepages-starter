import assert from "node:assert/strict";
import { test } from "node:test";

import type { PoiValue } from "@homepages/concrete";

import { isMappable, isNamed } from "./poi-rows";

const row: PoiValue = {
  id: "poi_r1",
  place_id: "gplace_amtrak",
  name: "Troy Transit Center",
  address: "1201 Doyle Dr, Troy, MI 48083",
  lat: 42.5434,
  lng: -83.1626,
  distance_m: 2400,
  rating: null,
  review_count: null,
  type_label: null,
  price_level: null,
  website_uri: null,
  google_maps_uri: null,
  summary: null,
  photo: null,
  photo_credit: null,
};

void test("isNamed drops a row whose name was cleared", () => {
  assert.equal(isNamed(row), true);
  assert.equal(isNamed({ ...row, name: "" }), false);
  assert.equal(isNamed({ ...row, name: null }), false);
});

void test("isMappable takes a named row with a finite pair, and nothing else", () => {
  assert.equal(isMappable(row), true);
  assert.equal(isMappable({ ...row, name: "" }), false);
  assert.equal(isMappable({ ...row, lat: Number.NaN }), false);
  assert.equal(isMappable({ ...row, lng: Number.POSITIVE_INFINITY }), false);
  assert.equal(isMappable({ ...row, lat: null }), false);
});
