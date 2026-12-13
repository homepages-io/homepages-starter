// What the fill is offered, asserted where the type system cannot: a key's drawing is typed
// complete in ./presentation.ts, which an asset loader would be needed to import here.
import assert from "node:assert/strict";
import { test } from "node:test";

import { AMENITY_ICON_OPTIONS, HIGHLIGHT_IMAGE_OPTIONS, HIGHLIGHT_SUBJECTS, ICON_GUIDE, ICON_VOCABULARY } from "./catalog";

const values = (options: readonly { value: string }[]): string[] => options.map((option) => option.value);

void test("each vocabulary's keys are unique", () => {
  for (const options of [AMENITY_ICON_OPTIONS, HIGHLIGHT_IMAGE_OPTIONS]) {
    const keys = values(options);
    assert.equal(new Set(keys).size, keys.length);
  }
});

// Past 30 keys the pick is asked a page at a time, and each page sees only its own glyphs.
void test("the glyph vocabulary fits one ask", () => {
  assert.ok(ICON_VOCABULARY.length <= 30, `${ICON_VOCABULARY.length} glyphs`);
});

void test("every icon option is a bare name, and the guide lists what each suits", () => {
  for (const entry of ICON_VOCABULARY) {
    assert.ok(!/[—:(]/.test(entry.label), `icon "${entry.value}" label is not a bare name: ${entry.label}`);
    assert.ok(entry.suits.length > 0, `icon "${entry.value}" suits nothing`);
    assert.ok(ICON_GUIDE.includes(`${entry.value} (${entry.label}): ${entry.suits}`), `icon "${entry.value}" is missing from ICON_GUIDE`);
  }
  assert.deepEqual(AMENITY_ICON_OPTIONS, ICON_VOCABULARY.map(({ value, label }) => ({ value, label })), "the select's options carry no hint");
});

void test("a subject is offered as a photo or a glyph, never both", () => {
  const photos = new Set(values(HIGHLIGHT_IMAGE_OPTIONS));
  for (const key of values(AMENITY_ICON_OPTIONS)) assert.ok(!photos.has(key), `"${key}" is both`);
});

void test("the list's brief names every photo subject", () => {
  for (const option of HIGHLIGHT_IMAGE_OPTIONS) {
    assert.ok(HIGHLIGHT_SUBJECTS.includes(option.label.toLowerCase()), `"${option.label}" is missing from HIGHLIGHT_SUBJECTS`);
  }
});
