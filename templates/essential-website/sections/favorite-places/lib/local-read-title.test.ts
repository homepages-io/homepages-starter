import assert from "node:assert/strict";
import { test } from "node:test";

import { localReadTitle } from "./local-read-title";

void test("the title takes the agent's first name", () => {
  assert.equal(localReadTitle("Claire Hadley"), "Claire's read on the local area");
  assert.equal(localReadTitle("  Claire  "), "Claire's read on the local area");
});

void test("a missing or blank name falls back to the nameless title", () => {
  assert.equal(localReadTitle(null), "A local's read on the area");
  assert.equal(localReadTitle("   "), "A local's read on the area");
  assert.equal(localReadTitle(""), "A local's read on the area");
});
