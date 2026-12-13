import assert from "node:assert/strict";
import { test } from "node:test";

import type { AddressValue } from "@homepages/concrete";

import { addressLine, addressLines } from "./address-lines";

const place = (parts: Partial<AddressValue>): AddressValue => ({
  street: null,
  unit: null,
  city: null,
  state: null,
  postal: null,
  latitude: null,
  longitude: null,
  source: null,
  ...parts,
});

void test("prints a US address as street and city/state/postal lines", () => {
  assert.deepEqual(
    addressLines(place({ street: "1321 5th Avenue North", city: "Nashville", state: "TN", postal: "37208" })),
    { street: "1321 5th Avenue North", locality: "Nashville, TN 37208" },
  );
});

void test("keeps a suite on the street line and the city on the second", () => {
  assert.deepEqual(
    addressLines(place({ street: "1400 Rosa L Parks Blvd", unit: "Suite 210", city: "Nashville", state: "TN", postal: "37208" })),
    {
      street: "1400 Rosa L Parks Blvd, Suite 210",
      locality: "Nashville, TN 37208",
    },
  );
});

void test("an address with only a street stays on one line", () => {
  assert.deepEqual(addressLines(place({ street: "Main Street" })), {
    street: "Main Street",
    locality: "",
  });
});

void test("returns empty lines for no address", () => {
  assert.deepEqual(addressLines(null), { street: "", locality: "" });
  assert.equal(addressLine(null), "");
});

void test("the marquee line joins both lines", () => {
  assert.equal(
    addressLine(place({ street: "1321 5th Avenue North", city: "Nashville", state: "TN", postal: "37208" })),
    "1321 5th Avenue North, Nashville, TN 37208",
  );
});
