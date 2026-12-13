import assert from "node:assert/strict";
import { test } from "node:test";

import {
  CLOSED_OPEN_UNIT,
  firstVisibleUnitIndex,
  nextOpenUnit,
  resolveOpenUnit,
} from "./open-unit";

const visible = [{ index: 0 }, { index: 1 }, { index: 2 }];

void test("opens the first visible unit by its row index", () => {
  assert.equal(firstVisibleUnitIndex([]), null);
  assert.equal(firstVisibleUnitIndex([{ index: 0 }]), 0);
  assert.equal(firstVisibleUnitIndex([{ index: 3 }, { index: 4 }]), 3);
});

void test("closes the open unit when its summary is toggled, including the first", () => {
  assert.equal(nextOpenUnit(0, 0), CLOSED_OPEN_UNIT);
  assert.equal(nextOpenUnit(3, 3), CLOSED_OPEN_UNIT);
  assert.equal(resolveOpenUnit(CLOSED_OPEN_UNIT, visible), null);
  assert.equal(resolveOpenUnit(CLOSED_OPEN_UNIT, [{ index: 3 }, { index: 4 }]), null);
});

void test("opens a different unit and collapses it without reopening another", () => {
  assert.equal(nextOpenUnit(0, 2), 2);
  assert.equal(nextOpenUnit(2, 2), CLOSED_OPEN_UNIT);
  assert.equal(nextOpenUnit(null, 2), 2);
});

void test("falls back to the first visible unit when the open row leaves the page", () => {
  assert.equal(resolveOpenUnit(null, visible), 0);
  assert.equal(resolveOpenUnit(2, visible), 2);
  assert.equal(resolveOpenUnit(8, visible), 0);
  assert.equal(resolveOpenUnit(0, []), null);
});
