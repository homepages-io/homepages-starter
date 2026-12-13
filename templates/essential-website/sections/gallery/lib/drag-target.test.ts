import assert from "node:assert/strict";
import { test } from "node:test";

import { dragTarget } from "./drag-target";

const width = 400;
const threshold = 0.08;

void test("stays on the start slide until the drag covers the advance threshold", () => {
  const shy = width * threshold - 1;
  assert.equal(dragTarget(0, -shy, width, 4, true), 0);
  assert.equal(dragTarget(0, shy, width, 4, true), 0);
});

void test("advances once the drag covers eight percent of the slide", () => {
  const enough = width * threshold;
  assert.equal(dragTarget(0, -enough, width, 4, true), 1);
  assert.equal(dragTarget(2, enough, width, 4, true), 1);
});

void test("wraps when the carousel loops and clamps when it does not", () => {
  const enough = width * threshold;
  assert.equal(dragTarget(0, enough, width, 4, true), 3);
  assert.equal(dragTarget(0, enough, width, 4, false), 0);
});

void test("ignores empty or zero-width slides", () => {
  assert.equal(dragTarget(2, -200, width, 0, true), 2);
  assert.equal(dragTarget(2, -200, 0, 4, true), 2);
});
