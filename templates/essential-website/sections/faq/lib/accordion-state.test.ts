import assert from "node:assert/strict";
import { test } from "node:test";

import { cardClickToggles, getInitialOpenIndex, nextOpenIndex, openIndexFromSelection } from "./accordion-state";

void test("the first row is open at rest, and nothing is open with no rows", () => {
  assert.equal(getInitialOpenIndex(5), 0);
  assert.equal(getInitialOpenIndex(0), null);
});

void test("a plain click on the card toggles it", () => {
  assert.equal(cardClickToggles({ insideControl: false, hasSelection: false }), true);
});

void test("a click inside the card's own control is that control's, not the card's", () => {
  assert.equal(cardClickToggles({ insideControl: true, hasSelection: false }), false);
});

void test("a mouseup that ends a text selection does not toggle the card", () => {
  assert.equal(cardClickToggles({ insideControl: false, hasSelection: true }), false);
  assert.equal(cardClickToggles({ insideControl: true, hasSelection: true }), false);
});

void test("one open at a time: clicking another row replaces the open one, clicking it again closes it", () => {
  assert.equal(nextOpenIndex(0, 2), 2);
  assert.equal(nextOpenIndex(2, 2), null);
  assert.equal(nextOpenIndex(null, 1), 1);
});

void test("a bogus click index leaves the current state alone", () => {
  assert.equal(nextOpenIndex(1, -1), 1);
  assert.equal(nextOpenIndex(1, 1.5), 1);
});

void test("the editor's selection opens its row; the list itself restores the resting row", () => {
  assert.equal(openIndexFromSelection({ itemCount: 4, itemIndex: 2 }), 2);
  assert.equal(openIndexFromSelection({ itemCount: 4, itemIndex: undefined }), 0);
  assert.equal(openIndexFromSelection({ itemCount: 4, itemIndex: 4 }), null);
});
