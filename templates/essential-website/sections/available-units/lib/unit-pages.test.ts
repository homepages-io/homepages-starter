import assert from "node:assert/strict";
import { test } from "node:test";

import { chunkRows, pageOfUnit } from "./unit-pages";

void test("splits residences into fixed-size pages and keeps an empty page", () => {
  assert.deepEqual(chunkRows([0, 1, 2], 2), [[0, 1], [2]]);
  assert.deepEqual(chunkRows([], 8), [[]]);
});

void test("finds the page of a residence by its row index, or none when filtered out", () => {
  const pages = chunkRows([{ index: 0 }, { index: 2 }, { index: 5 }], 2);
  assert.equal(pageOfUnit(pages, 0), 0);
  assert.equal(pageOfUnit(pages, 5), 1);
  assert.equal(pageOfUnit(pages, 1), null);
});
