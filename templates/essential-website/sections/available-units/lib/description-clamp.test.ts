import assert from "node:assert/strict";
import { test } from "node:test";

import { isTextClamped, nextDescriptionOverflow } from "./description-clamp";

void test("flags a description taller than its clamped box", () => {
  assert.equal(isTextClamped({ scrollHeight: 84, clientHeight: 59 }), true);
  assert.equal(isTextClamped({ scrollHeight: 59, clientHeight: 59 }), false);
  assert.equal(isTextClamped({ scrollHeight: 60, clientHeight: 59 }), false);
});

void test("measures a collapsed description and keeps the answer once it is expanded", () => {
  assert.equal(nextDescriptionOverflow(false, false, { scrollHeight: 84, clientHeight: 59 }), true);
  assert.equal(nextDescriptionOverflow(true, false, { scrollHeight: 40, clientHeight: 40 }), false);
  assert.equal(nextDescriptionOverflow(true, true, { scrollHeight: 84, clientHeight: 84 }), true);
  assert.equal(nextDescriptionOverflow(false, true, { scrollHeight: 84, clientHeight: 84 }), false);
});
