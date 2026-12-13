import assert from "node:assert/strict";
import { test } from "node:test";

import { anchorSignature, cameraBox, parseAnchor } from "./map-anchors";

void test("parseAnchor reads a finite pair", () => {
  assert.deepEqual(parseAnchor("42.3122", "-71.1085"), { lat: 42.3122, lng: -71.1085 });
  assert.deepEqual(parseAnchor("0", "0"), { lat: 0, lng: 0 });
});

void test("parseAnchor rejects anything that is not two finite numbers", () => {
  assert.equal(parseAnchor(null, "-71.1"), null);
  assert.equal(parseAnchor("", "-71.1"), null, "an empty attribute is Number('') === 0, and must not read as the equator");
  assert.equal(parseAnchor("nowhere", "-71.1"), null);
  assert.equal(parseAnchor("42.3", "Infinity"), null);
});

void test("anchorSignature is equal for equal sets, in order, and empty for none", () => {
  const set = [{ lat: 1, lng: 2 }, { lat: 3, lng: 4 }];
  assert.equal(anchorSignature(set), anchorSignature([{ lat: 1, lng: 2 }, { lat: 3, lng: 4 }]));
  assert.notEqual(anchorSignature(set), anchorSignature([{ lat: 3, lng: 4 }, { lat: 1, lng: 2 }]));
  assert.equal(anchorSignature([]), "");
});

void test("cameraBox mirrors every pin through the centre, so the property is the box's middle", () => {
  const center = { lat: 10, lng: 20 };
  const box = cameraBox(center, [center, { lat: 11, lng: 23 }]);
  assert.deepEqual(box, [
    [17, 9],
    [23, 11],
  ]);
});

void test("cameraBox frames bare pins without a centre, and nothing with a lone property", () => {
  assert.deepEqual(cameraBox(null, [{ lat: 1, lng: 2 }, { lat: 3, lng: 5 }]), [
    [2, 1],
    [5, 3],
  ]);
  assert.equal(cameraBox({ lat: 10, lng: 20 }, [{ lat: 10, lng: 20 }]), null);
  assert.equal(cameraBox(null, []), null);
});
