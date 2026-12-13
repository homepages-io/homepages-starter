import assert from "node:assert/strict";
import { test } from "node:test";

import { soleUnitLabel } from "./unit-interest";

void test("a one-unit property's unit is sent without asking", () => {
  assert.equal(soleUnitLabel(["Residence 302"]), "Residence 302");
});

void test("several units leave the choice to the visitor", () => {
  assert.equal(soleUnitLabel(["Unit 1", "Unit 2"]), "");
});

void test("no units send nothing", () => {
  assert.equal(soleUnitLabel([]), "");
});
