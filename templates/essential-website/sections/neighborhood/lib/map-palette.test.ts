import assert from "node:assert/strict";
import { test } from "node:test";

import { isRoadLabelLayer, MAP_PALETTE, roadLineColor, shouldHideLayer } from "./map-palette";

void test("a hidden label family covers its prefix and its dashed variants only", () => {
  for (const id of ["poi-label", "transit-label", "airport-label", "road-number-shield", "road-exit-shield", "housenum-label", "building-number-label"]) {
    assert.equal(shouldHideLayer(id), true, id);
  }
  for (const id of ["road-label", "place-label", "poi-labels"]) assert.equal(shouldHideLayer(id), false, id);
});

void test("only road-label layers are filtered to major roads", () => {
  assert.equal(isRoadLabelLayer("road-label"), true);
  assert.equal(isRoadLabelLayer("road-label-simple"), true);
  assert.equal(isRoadLabelLayer("waterway-label"), false);
});

void test("a road line's casing takes the outline and its fill the land; rail keeps its own", () => {
  assert.equal(roadLineColor("road-minor-case"), MAP_PALETTE.roadOutline);
  assert.equal(roadLineColor("bridge-motorway-trunk-case"), MAP_PALETTE.roadOutline);
  assert.equal(roadLineColor("tunnel-street-bg"), MAP_PALETTE.roadOutline);
  assert.equal(roadLineColor("road-minor"), MAP_PALETTE.land);
  assert.equal(roadLineColor("road-rail"), null);
  assert.equal(roadLineColor("aerialway"), null);
  assert.equal(roadLineColor("waterway"), null);
});
