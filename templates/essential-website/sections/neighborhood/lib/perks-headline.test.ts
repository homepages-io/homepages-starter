import assert from "node:assert/strict";
import { test } from "node:test";

import { perksHeadline } from "./perks-headline";

void test("city and state join into the headline", () => {
  assert.equal(perksHeadline("Nashville", "TN"), "The perks of Nashville, TN");
});

void test("either part alone stands when the other is blank", () => {
  assert.equal(perksHeadline("Nashville", null), "The perks of Nashville");
  assert.equal(perksHeadline("Nashville", "  "), "The perks of Nashville");
  assert.equal(perksHeadline(null, "TN"), "The perks of TN");
  assert.equal(perksHeadline("", "TN"), "The perks of TN");
});

void test("no locality hides the headline", () => {
  assert.equal(perksHeadline(null, null), null);
  assert.equal(perksHeadline("  ", ""), null);
});
