import assert from "node:assert/strict";
import { test } from "node:test";

import type { VideoValue } from "@homepages/concrete";

import { linkProvider, playableValue, providerMessage, providerReports } from "./provider";

const link = (url: string, provider?: string): VideoValue => ({ source: "link", url, provider } as unknown as VideoValue);

void test("the provider is the resolver's id first, else read off the host", () => {
  assert.equal(linkProvider(link("https://example.com/embed/1", "vimeo")), "vimeo");
  assert.equal(linkProvider(link("https://www.youtube.com/embed/abc")), "youtube");
  assert.equal(linkProvider(link("https://youtu.be/abc")), "youtube");
  assert.equal(linkProvider(link("https://player.vimeo.com/video/1")), "vimeo");
  assert.equal(linkProvider(link("https://example.com/video.mp4")), "other");
});

void test("an upload and an empty slot are no provider", () => {
  assert.equal(linkProvider(null), "other");
  assert.equal(linkProvider({ source: "upload", url: "https://cdn.example.com/v.mp4" } as unknown as VideoValue), "other");
});

void test("only a YouTube link gains the state-report flag", () => {
  const youtube = playableValue(link("https://www.youtube.com/embed/abc?autoplay=1"));
  assert.equal(youtube?.url, "https://www.youtube.com/embed/abc?autoplay=1&enablejsapi=1");
  const vimeo = link("https://player.vimeo.com/video/1");
  assert.equal(playableValue(vimeo), vimeo);
  assert.equal(playableValue(null), null);
});

void test("a message parses from a string or an object, and nothing else", () => {
  assert.deepEqual(providerMessage("{\"event\":\"ready\"}"), { event: "ready" });
  assert.deepEqual(providerMessage({ event: "ready" }), { event: "ready" });
  assert.equal(providerMessage("not json"), null);
  assert.equal(providerMessage(7), null);
});

void test("YouTube reports readiness, its time, and its state", () => {
  assert.deepEqual(providerReports("youtube", { event: "onReady" }), [{ kind: "ready" }]);
  assert.deepEqual(providerReports("youtube", { event: "infoDelivery", info: { currentTime: 3.2, duration: 95, playerState: 1 } }), [
    { kind: "time", seconds: 3.2, duration: 95 },
    { kind: "playing" },
  ]);
  assert.deepEqual(providerReports("youtube", { event: "onStateChange", info: 2 }), [{ kind: "paused" }]);
  assert.deepEqual(providerReports("youtube", { event: "onStateChange", info: 3 }), [{ kind: "paused" }], "buffering holds the clock");
  assert.deepEqual(providerReports("youtube", { event: "infoDelivery", info: { playerState: 0 } }), [{ kind: "ended" }]);
});

void test("Vimeo reports readiness, its time, and its events", () => {
  assert.deepEqual(providerReports("vimeo", { event: "ready" }), [{ kind: "ready" }]);
  assert.deepEqual(providerReports("vimeo", { event: "timeupdate", data: { seconds: 4, duration: 60 } }), [{ kind: "time", seconds: 4, duration: 60 }]);
  assert.deepEqual(providerReports("vimeo", { event: "play" }), [{ kind: "playing" }]);
  assert.deepEqual(providerReports("vimeo", { event: "pause" }), [{ kind: "paused" }]);
  assert.deepEqual(providerReports("vimeo", { event: "ended" }), [{ kind: "ended" }]);
});

void test("another provider reports nothing", () => {
  assert.deepEqual(providerReports("other", { event: "ready" }), []);
});
