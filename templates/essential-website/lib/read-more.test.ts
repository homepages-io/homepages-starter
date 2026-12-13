import assert from "node:assert/strict";
import { test } from "node:test";

import { splitTextForReadMore } from "./read-more";

void test("a text within its budget is all preview", () => {
  assert.deepEqual(splitTextForReadMore("Oak floors throughout.", 40), { preview: "Oak floors throughout.", rest: "" });
  assert.deepEqual(splitTextForReadMore("Exactly ten", 11), { preview: "Exactly ten", rest: "" });
});

void test("over budget, the preview ends at the last whole word that fits", () => {
  const { preview, rest } = splitTextForReadMore("A quartz kitchen opens onto the terrace", 20);
  assert.equal(preview, "A quartz kitchen");
  assert.equal(rest, "opens onto the terrace");
});

void test("a word ending exactly at the budget stays in the preview", () => {
  assert.deepEqual(splitTextForReadMore("Oak floors and stone", 10), { preview: "Oak floors", rest: "and stone" });
});

void test("a paragraph break at the cut leaves no stray whitespace", () => {
  const { preview, rest } = splitTextForReadMore("First paragraph here.\n\nSecond one", 22);
  assert.equal(preview, "First paragraph here.");
  assert.equal(rest, "Second one");
});

void test("one word longer than the budget is cut at the budget", () => {
  assert.deepEqual(splitTextForReadMore("Floor-to-ceiling", 5), { preview: "Floor", rest: "-to-ceiling" });
});
