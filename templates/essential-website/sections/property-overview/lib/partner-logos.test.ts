import assert from "node:assert/strict";
import { test } from "node:test";

import { partnerLogoContacts } from "./partner-logos";

const contact = (name: string, org_name: string | null, logo_dark: unknown) => ({ name, org_name, logo_dark });

void test("a team at two brokerages keeps the first contact of each, in roster order", () => {
  const team = [
    contact("Maren", "Cutwater Residential", { id: "cutwater" }),
    contact("Julian", "Cutwater Residential", { id: "cutwater" }),
    contact("Leyla", "Haddad & Lowe Realty", { id: "haddad" }),
    contact("Owen", "Cutwater Residential", { id: "cutwater-2" }),
    contact("Desmond", "Haddad & Lowe Realty", { id: "haddad" }),
  ];
  assert.deepEqual(partnerLogoContacts(team).map((c) => c.name), ["Maren", "Leyla"]);
});

void test("the brokerage name matches regardless of case and spacing", () => {
  const team = [contact("A", "Cutwater  Residential", { id: "1" }), contact("B", " cutwater residential", { id: "2" })];
  assert.deepEqual(partnerLogoContacts(team).map((c) => c.name), ["A"]);
});

void test("a contact without a dark logo is left out", () => {
  const team = [contact("A", "Firm", null), contact("B", "Firm", { id: "1" })];
  assert.deepEqual(partnerLogoContacts(team).map((c) => c.name), ["B"]);
});

void test("contacts with no brokerage name collapse only when they hold the same logo", () => {
  const team = [contact("A", null, { id: "1" }), contact("B", "", { id: "1" }), contact("C", null, { id: "2" })];
  assert.deepEqual(partnerLogoContacts(team).map((c) => c.name), ["A", "C"]);
});
