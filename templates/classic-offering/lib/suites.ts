// The suite pages' declarations, shared by the six `suite-<k>` sections and their photo pages,
// each built with its `k` fixed (a render is never told which page it is), as a carousel's floor
// plan slides are. Page k draws the property's k-th commercial space; a page past the
// last space hides itself and drops out of the PDF. No price is read or printed: the rental
// rate is always "Upon request". No JSX: the sections' `compute()`s import this.
import { compute, facts, fill, image, number, select, text, url } from "@homepages/concrete";

import { frameSlots } from "./frame-slots";

const SPACES = facts.commercial_spaces;
const NOTES = [facts.description, facts.uploads] as const;
const NO_PRICE = "Never state a rent, a rate or a price.";

export const count = (n: number): string => Math.round(n).toLocaleString("en-US");

/** "2nd floor" from the record's "2nd"; a level that already says so is left alone. */
export const floorName = (floor: string | null | undefined): string =>
  !floor ? "" : /floor|level|street|basement/i.test(floor) ? floor : `${floor} floor`;

/** A plan over this wide for its height takes the page's full width. */
const WIDE = 2.2;

const photoAt = (i: number, n: number, label: string) =>
  image({
    label,
    crop: { mode: "free" },
    source: compute({ reads: [SPACES.photos] }, (photos) => {
      const media = photos[i]?.[n];
      return media?.option === "image" ? media : null;
    }),
  });

/** Where a photo was taken, as a percentage across and down the plan; unset, no pin. */
const pinAt = (n: number, axis: "across" | "down") => number({ label: `Photo ${String(n)} pin, % ${axis}`, decimals: true, source: compute((): number | null => null) });

const captionAt = (n: number) => text.short({ label: `Photo ${String(n)} caption`, cap: 24, source: compute(() => "") });

/** Suite page `k`'s slots (1-based). */
export function suiteSlots(k: number) {
  const i = k - 1;
  // The page's space, the k-th of the property's: a rule, not a slot.
  const space = compute({ reads: [SPACES] }, (spaces) => spaces[i] ?? null);
  const reads = [...NOTES, space.label, space.use, space.amenities] as const;
  return {
    ...frameSlots(),
    name: text.short({ label: "Suite", cap: 28, source: space.label }),
    meta: text.short({
      label: "Floor and size",
      hidden: true,
      source: compute({ reads: [space.floor, space.sqft] }, (floor, sqft) => [floorName(floor), sqft ? `${count(sqft)} SF` : ""].filter(Boolean).join(" · ")),
    }),
    floor: text.short({ label: "Floor", cap: 24, source: compute({ reads: [space.floor] }, (floor) => floorName(floor)) }),
    size: text.short({ label: "Square feet", hidden: true, source: compute({ reads: [space.sqft] }, (sqft) => (sqft ? count(sqft) : "")) }),
    rate_label: text.short({ label: "Rate label", hidden: true, source: compute({ reads: [facts.listing_intent] }, (intent) => (intent === "for_rent" ? "Rental rate" : "Asking price")) }),
    rate: text.short({ label: "Rate", hidden: true, source: compute(() => "Upon request") }),
    available: text.short({ label: "Available", cap: 20, source: fill.write({ reads, brief: "When this suite is available, as the materials give it (\"Now\").", none: true }) }),
    term: text.short({ label: "Lease term", cap: 20, source: fill.write({ reads, brief: `This suite's lease term, as the materials give it ("Negotiable"). ${NO_PRICE}`, none: true }) }),
    use: text.short({ label: "Use", cap: 28, source: space.use }),
    about: text.medium({ label: "Condition", cap: 140, source: fill.write({ reads, brief: `One sentence on this suite's condition for a tenant: its layout, finishes and what it suits. ${NO_PRICE}` }) }),
    short: text.short({ label: "Condition, for the availability table", cap: 56, source: fill.write({ reads, brief: `This suite's condition on one line for the availability table ("Turnkey office, open layout, high ceilings"). ${NO_PRICE}` }) }),
    tour: url({ label: "Tour link", accepts: "tour", source: fill.write({ reads, brief: "This suite's own 3D tour link, only when the materials give one for this suite.", none: true }) }),
    plan: image({
      label: "Floor plan",
      crop: { mode: "free" },
      source: compute({ reads: [SPACES.floor_plans] }, (plans) => {
        const media = plans[i]?.[0]?.media;
        return media?.option === "image" ? media : null;
      }),
    }),
    photo_1: photoAt(i, 0, "Photo 1"),
    caption_1: captionAt(1),
    pin_1_x: pinAt(1, "across"),
    pin_1_y: pinAt(1, "down"),
    photo_2: photoAt(i, 1, "Photo 2"),
    caption_2: captionAt(2),
    pin_2_x: pinAt(2, "across"),
    pin_2_y: pinAt(2, "down"),
    photo_3: photoAt(i, 2, "Photo 3"),
    caption_3: captionAt(3),
    pin_3_x: pinAt(3, "across"),
    pin_3_y: pinAt(3, "down"),
  };
}

/** The page's display: hidden past the last space; wide when the plan is. */
export function suiteDisplay(k: number) {
  const i = k - 1;
  return {
    visibility: select({
      values: ["hidden", "visible"],
      source: compute({ reads: [SPACES.label] }, (labels) => (i < labels.length ? "visible" : "hidden")),
    }),
    variant: select({
      values: ["standard", "wide"],
      source: compute({ reads: [SPACES.floor_plans] }, (plans) => {
        const media = plans[i]?.[0]?.media;
        return media?.option === "image" && media.value.width && media.value.height && media.value.width / media.value.height > WIDE ? "wide" : "standard";
      }),
    }),
  } as const;
}

/** The "existing conditions" page after suite `k`: six of its photos. */
export function suitePhotoSlots(k: number) {
  const i = k - 1;
  return {
    ...frameSlots(),
    name: text.short({ label: "Suite", hidden: true, source: compute({ reads: [SPACES.label] }, (labels) => labels[i] ?? "") }),
    photo_1: photoAt(i, 0, "Photo 1"),
    caption_1: captionAt(1),
    photo_2: photoAt(i, 1, "Photo 2"),
    caption_2: captionAt(2),
    photo_3: photoAt(i, 2, "Photo 3"),
    caption_3: captionAt(3),
    photo_4: photoAt(i, 3, "Photo 4"),
    caption_4: captionAt(4),
    photo_5: photoAt(i, 4, "Photo 5"),
    caption_5: captionAt(5),
    photo_6: photoAt(i, 5, "Photo 6"),
    caption_6: captionAt(6),
  };
}

/** It prints for a space with five photos or more; the user may hide it. */
export function suitePhotoDisplay(k: number) {
  const i = k - 1;
  return {
    visibility: select({
      values: ["hidden", "visible"],
      source: compute({ reads: [SPACES.label, SPACES.photos] }, (labels, photos) =>
        i < labels.length && (photos[i] ?? []).length >= 5 ? "visible" : "hidden",
      ),
    }),
  } as const;
}
