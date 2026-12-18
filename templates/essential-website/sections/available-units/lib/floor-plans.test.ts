import assert from "node:assert/strict";
import { test } from "node:test";

import type { MediaValue } from "@homepages/concrete";

import { unitPlans } from "./floor-plans";

const page = { url: "media/plan-page-1.png", alt: null, width: 1200, height: 1600 };

void test("a PDF plan draws as its first page, an image plan as itself, and a plan with neither draws nothing", () => {
  const image = { url: "media/plan.png", alt: null, width: 2048, height: 1448 };
  const pdf = { option: "document", value: { url: "media/plan.pdf", poster: page } } as unknown as MediaValue;
  const unrendered = { option: "document", value: { url: "media/plan.pdf", poster: null } } as unknown as MediaValue;
  const plans = unitPlans([
    { media: { option: "image", value: image } as unknown as MediaValue, floor: "Lower" },
    { media: pdf, floor: "Upper" },
    { media: unrendered, floor: null },
    { media: null, floor: null },
  ]);
  assert.deepEqual(plans, [
    { image, floor: "Lower" },
    { image: page, floor: "Upper" },
  ]);
});
