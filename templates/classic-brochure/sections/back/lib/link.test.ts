import assert from "node:assert/strict";
import { test } from "node:test";

import { linkLabel, qrDestination } from "./link";

void test("the property's site is the destination, a bare host given its scheme", () => {
  assert.equal(qrDestination("https://618twentieth.example/", "https://agent.example/"), "https://618twentieth.example/");
  assert.equal(qrDestination("618twentieth.example", null), "https://618twentieth.example/");
});

void test("no site, or one no phone could open, falls back to the agent's website", () => {
  assert.equal(qrDestination(null, "littleriverrealty.example"), "https://littleriverrealty.example/");
  assert.equal(qrDestination("   ", "https://littleriverrealty.example/"), "https://littleriverrealty.example/");
  assert.equal(qrDestination("not a link", "https://littleriverrealty.example/"), "https://littleriverrealty.example/");
  assert.equal(qrDestination("localhost", "https://littleriverrealty.example/"), "https://littleriverrealty.example/");
});

void test("with neither, there is no destination", () => {
  assert.equal(qrDestination(null, null), null);
  assert.equal(qrDestination("", "localhost"), null);
});

void test("the printed link is the host alone", () => {
  assert.equal(linkLabel("https://www.littleriverrealty.example/"), "littleriverrealty.example");
  assert.equal(linkLabel("618twentieth.example/units"), "618twentieth.example");
  assert.equal(linkLabel(""), null);
});
