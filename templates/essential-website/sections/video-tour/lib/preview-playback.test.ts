import assert from "node:assert/strict";
import { test } from "node:test";

import {
  clockHeld,
  clockPlaying,
  clockSeconds,
  clockSynced,
  previewDuration,
  previewHasEnded,
  previewProgress,
  STOPPED_CLOCK,
} from "./preview-playback";

void test("the preview is capped at ten seconds, or the video's own length when shorter", () => {
  assert.equal(previewDuration(30, 10), 10);
  assert.equal(previewDuration(6, 10), 6);
});

void test("an unknown duration falls back to the cap", () => {
  assert.equal(previewDuration(NaN, 10), 10);
  assert.equal(previewDuration(0, 10), 10);
});

void test("progress is measured against the capped length", () => {
  assert.equal(previewProgress(5, 30, 10), 0.5);
  assert.equal(previewProgress(10, 30, 10), 1);
  assert.equal(previewProgress(3, 6, 10), 0.5);
});

void test("the preview ends once the current time reaches the cap", () => {
  assert.equal(previewHasEnded(10, 30, 10), true);
  assert.equal(previewHasEnded(9.99, 30, 10), false);
  assert.equal(previewHasEnded(6, 6, 10), true);
});

void test("a stopped clock stands still until the player reports playing", () => {
  assert.equal(clockSeconds(STOPPED_CLOCK, 5_000), 0);
  const playing = clockPlaying(STOPPED_CLOCK, 1_000);
  assert.equal(clockSeconds(playing, 3_500), 2.5);
  assert.equal(clockPlaying(playing, 2_000), playing, "a repeated playing report does not restart the run");
});

void test("a held clock keeps the position it ran to", () => {
  const held = clockHeld(clockPlaying(STOPPED_CLOCK, 1_000), 4_000);
  assert.equal(held.since, null);
  assert.equal(clockSeconds(held, 9_000), 3);
});

void test("a reported time replaces the run-on one, and runs on only while playing", () => {
  const playing = clockSynced(clockPlaying(STOPPED_CLOCK, 0), 1.5, 40, 2_000);
  assert.equal(clockSeconds(playing, 3_000), 2.5);
  assert.equal(playing.duration, 40);
  const held = clockSynced(STOPPED_CLOCK, 4, NaN, 2_000);
  assert.equal(clockSeconds(held, 9_000), 4);
  assert.ok(Number.isNaN(held.duration));
  assert.equal(clockSynced(playing, 3, NaN, 4_000).duration, 40, "an unknown duration keeps the last known");
});
