import assert from "node:assert/strict";
import { test } from "node:test";

import { photoLayout } from "./photo-layout";

const photo = { id: "p" };

void test("five strong photos fill the five-photo grid", () => {
  assert.equal(photoLayout([photo, photo, photo, photo, photo]), "five");
});

void test("three or four draw the three-photo panel", () => {
  assert.equal(photoLayout([photo, photo, photo, null, null]), "three");
  assert.equal(photoLayout([photo, null, photo, photo, photo]), "three");
});

void test("fewer than three draw the one-photo panel", () => {
  assert.equal(photoLayout([photo, photo, null, null, null]), "one");
  assert.equal(photoLayout([null, null, null, null, null]), "one");
});
