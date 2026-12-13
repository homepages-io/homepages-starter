import assert from "node:assert/strict";
import { test } from "node:test";

import {
  getActivePoiCameraOptions,
  getCardOverflowCorrection,
  getNeighborhoodMapBounds,
  getNeighborhoodMapFitPadding,
} from "./map-camera";

const home = { lng: -86.79, lat: 36.18 };
const map = { left: 0, right: 1000, top: 0, bottom: 800 };

void test("a card inside the inset needs no pan", () => {
  assert.deepEqual(getCardOverflowCorrection({ left: 400, right: 634, top: 250, bottom: 533 }, map, 16), { x: 0, y: 0 });
});

void test("a card past an edge pans back by its overflow plus the inset", () => {
  assert.deepEqual(getCardOverflowCorrection({ left: 800, right: 1034, top: 250, bottom: 533 }, map, 16), { x: 50, y: 0 });
  assert.deepEqual(getCardOverflowCorrection({ left: -40, right: 194, top: 250, bottom: 533 }, map, 16), { x: -56, y: 0 });
  assert.deepEqual(getCardOverflowCorrection({ left: 400, right: 634, top: -20, bottom: 263 }, map, 16), { x: 0, y: -36 });
  assert.deepEqual(getCardOverflowCorrection({ left: 400, right: 634, top: 600, bottom: 883 }, map, 16), { x: 0, y: 99 });
});

void test("a card larger than the map aligns to the inset origin", () => {
  assert.deepEqual(getCardOverflowCorrection({ left: -80, right: 1200, top: -40, bottom: 900 }, map, 16), { x: -96, y: -56 });
});

void test("category bounds hold every place and the home", () => {
  assert.deepEqual(getNeighborhoodMapBounds([{ lng: -86.8, lat: 36.19 }], home), [
    [-86.8, 36.18],
    [-86.79, 36.19],
  ]);
  const outside = getNeighborhoodMapBounds([{ lng: -86.81, lat: 36.2 }, { lng: -86.8, lat: 36.19 }], home);
  assert.equal(outside?.[0][1], 36.18);
  assert.equal(outside?.[1][0], -86.79);
});

void test("category bounds ignore a missing home and an empty category", () => {
  assert.equal(getNeighborhoodMapBounds([], null), null);
  assert.deepEqual(getNeighborhoodMapBounds([], home), [
    [home.lng, home.lat],
    [home.lng, home.lat],
  ]);
});

void test("an open place centres in the map beside the desktop panel, unpadded", () => {
  const camera = getActivePoiCameraOptions(home.lng, home.lat, false, {
    mapWidth: 1880,
    panelInset: 620,
    markerWidth: 71,
    cardWidth: 234,
    gap: 10,
  });
  assert.deepEqual(camera.center, [home.lng, home.lat]);
  assert.deepEqual(camera.offset, [310, 0]);
  assert.equal(camera.padding, 0);
  assert.equal(camera.duration, 500);
});

void test("on a narrow map the pin shifts left only as far as its side card needs", () => {
  const camera = getActivePoiCameraOptions(home.lng, home.lat, true, {
    mapWidth: 358,
    panelInset: 0,
    markerWidth: 60,
    cardWidth: 224,
    gap: 13,
  });
  const pinCenter = 358 / 2 + camera.offset[0];
  assert.ok(pinCenter - 60 / 2 >= 16);
  assert.equal(pinCenter + 60 / 2 + 13 + 224, 358 - 16);
  assert.equal(camera.offset[1], 0);
  assert.equal(camera.duration, 0);
});

void test("desktop padding clears the side panel; mobile padding is even", () => {
  const desktop = getNeighborhoodMapFitPadding(1440, 440, { width: 1400, height: 843 });
  assert.deepEqual(desktop, { top: 120, right: 160, bottom: 160, left: 440 + 80 });
  assert.deepEqual(getNeighborhoodMapFitPadding(390, 440, { width: 358, height: 628 }), {
    top: 88,
    right: 88,
    bottom: 88,
    left: 88,
  });
});

void test("the open mobile place list pushes the fit below it, never past a usable frame", () => {
  const mobile = { width: 358, height: 628 };
  const underList = getNeighborhoodMapFitPadding(390, 0, mobile, 320);
  assert.deepEqual(underList, { top: 320 + 88, right: 88, bottom: 88, left: 88 });
  assert.equal(getNeighborhoodMapFitPadding(390, 0, mobile, 560).top, 628 - 88 - 96);
  assert.equal(getNeighborhoodMapFitPadding(1440, 440, { width: 1400, height: 843 }, 320).top, 120);
});

void test("padding shrinks on a small canvas so the fit stays possible", () => {
  assert.deepEqual(getNeighborhoodMapFitPadding(390, 0, { width: 240, height: 250 }), {
    top: 50,
    right: 60,
    bottom: 62,
    left: 60,
  });
  const shortDesktop = getNeighborhoodMapFitPadding(1024, 400, { width: 992, height: 400 });
  assert.equal(shortDesktop.top, 80);
  assert.equal(shortDesktop.bottom, 100);
  assert.ok(shortDesktop.left + shortDesktop.right < 992);
});
