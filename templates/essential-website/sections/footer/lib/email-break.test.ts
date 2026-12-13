import assert from "node:assert/strict";
import { test } from "node:test";

import { splitAfterAt } from "./email-break";

void test("splits an email after its @, the @ kept with the local part", () => {
  assert.deepEqual(splitAfterAt("monique@corbelresidential.example"), ["monique@", "corbelresidential.example"]);
  assert.deepEqual(splitAfterAt("a@b.co"), ["a@", "b.co"]);
});

void test("splits after the first @ only", () => {
  assert.deepEqual(splitAfterAt("odd@name@example.com"), ["odd@", "name@example.com"]);
});

void test("offers no break without a usable @", () => {
  assert.equal(splitAfterAt("leasing.example.com"), null);
  assert.equal(splitAfterAt("@example.com"), null);
  assert.equal(splitAfterAt("name@"), null);
  assert.equal(splitAfterAt(""), null);
});
