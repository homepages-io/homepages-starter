import assert from "node:assert/strict";
import { test } from "node:test";

import { isPreloadNeighbor } from "./preload-window";

const preloaded = (active: number, count: number): number[] =>
  Array.from({ length: count }, (_, index) => index).filter((index) => isPreloadNeighbor(index, active, count));

void test("preloads the next two photos and the previous one", () => {
  assert.deepEqual(preloaded(5, 12), [4, 6, 7]);
});

void test("wraps around the ends of the looping carousel", () => {
  assert.deepEqual(preloaded(0, 12), [1, 2, 11]);
  assert.deepEqual(preloaded(11, 12), [0, 1, 10]);
});

void test("never preloads the active slide and stays cheap on small galleries", () => {
  assert.deepEqual(preloaded(0, 1), []);
  assert.deepEqual(preloaded(0, 2), [1]);
  assert.deepEqual(preloaded(1, 3), [0, 2]);
  assert.deepEqual(preloaded(0, 0), []);
});
