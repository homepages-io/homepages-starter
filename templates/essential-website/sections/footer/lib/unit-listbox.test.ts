import assert from "node:assert/strict";
import { test } from "node:test";

import { handleUnitListboxKey, INITIAL_UNIT_LISTBOX_STATE, selectUnitByLabel } from "./unit-listbox";

const labels = ["Residence 101", "Residence 102", "Penthouse 501"];

void test("selects the unit whose label matches exactly", () => {
  const next = selectUnitByLabel(INITIAL_UNIT_LISTBOX_STATE, labels, "Residence 102");
  assert.equal(next.selectedIndex, 1);
  assert.equal(next.highlightedIndex, 1);
  assert.equal(next.open, false);
});

void test("matches labels ignoring case and surrounding whitespace", () => {
  const next = selectUnitByLabel(INITIAL_UNIT_LISTBOX_STATE, labels, "  penthouse 501  ");
  assert.equal(next.selectedIndex, 2);
});

void test("leaves state unchanged when no label matches or the list is empty", () => {
  assert.equal(selectUnitByLabel(INITIAL_UNIT_LISTBOX_STATE, labels, "Townhome 1"), INITIAL_UNIT_LISTBOX_STATE);
  assert.equal(selectUnitByLabel(INITIAL_UNIT_LISTBOX_STATE, [], "Residence 101"), INITIAL_UNIT_LISTBOX_STATE);
});

void test("arrows open the list, then wrap the highlight; Enter chooses and closes", () => {
  const opened = handleUnitListboxKey(INITIAL_UNIT_LISTBOX_STATE, 3, "ArrowDown");
  assert.deepEqual(opened, { open: true, highlightedIndex: 0, selectedIndex: null });
  const wrapped = handleUnitListboxKey(opened, 3, "ArrowUp");
  assert.equal(wrapped.highlightedIndex, 2);
  assert.deepEqual(handleUnitListboxKey(wrapped, 3, "Enter"), { open: false, highlightedIndex: 2, selectedIndex: 2 });
  assert.equal(handleUnitListboxKey(INITIAL_UNIT_LISTBOX_STATE, 0, "ArrowDown"), INITIAL_UNIT_LISTBOX_STATE);
});
