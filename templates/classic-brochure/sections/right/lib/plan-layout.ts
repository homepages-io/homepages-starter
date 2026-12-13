import type { ImageValue } from "@homepages/concrete";

/**
 * The inside right panel's three cases, each its own fields: the neighbourhood map over a few
 * places as cards or over many as rows, or the floor plans page.
 */
export type RightCase = "few-places" | "many-places" | "floor-plans";

/** The cards' three rows of three: past this many places the map starts on rows. */
export const CARD_MAX = 9;

/** The rows' two columns of six, all the place lists hold. */
export const ROW_MAX = 12;

/** The units the plans page draws a row for. */
export const UNIT_MAX = 3;

/**
 * The case the plans and places found start on: the floor plans when any unit has a plan,
 * else the map, as rows past nine places. The user may switch to any case.
 */
export function rightCase(hasPlans: boolean, placeCount: number): RightCase {
  if (hasPlans) return "floor-plans";
  return placeCount > CARD_MAX ? "many-places" : "few-places";
}

/** How many places a map case draws; the rest stay mounted, hidden. */
export function placeLimit(rightCase: RightCase): number {
  return rightCase === "few-places" ? CARD_MAX : ROW_MAX;
}

/**
 * The plans page's two layouts, which the render derives from the units list: one unit's
 * name and specs over its plans, or a row per unit.
 */
export type PlansLayout = "unit" | "units";

export function plansLayout(unitCount: number): PlansLayout {
  return unitCount > 1 ? "units" : "unit";
}

/** One drawn plan: the unit's index in the units list and the plan's in its floor plans. */
export type PlanSlot = { unit: number; plan: number };

/** Which plans a layout draws: the first plan of each unit that has one, three at most, or the one unit's first two. */
export function drawnPlans(layout: PlansLayout, plansPerUnit: readonly number[]): PlanSlot[] {
  if (layout === "unit") return Array.from({ length: Math.min(2, plansPerUnit[0] ?? 0) }, (_, plan) => ({ unit: 0, plan }));
  return plansPerUnit.flatMap((count, unit) => (count > 0 ? [{ unit, plan: 0 }] : [])).slice(0, UNIT_MAX);
}

/** Where the plans end: the design's 36 over the banner (the banner at 816, the rows' foot at 780). */
const PLANS_FOOT = 780;
/** The unit rows' top, under the title. */
const ROWS_TOP = 150;
/**
 * The one unit's plans' top, under its specs (four spec lines end near 233): a lone plan 30
 * under them, two plans 15 under them and 15 apart, so each of the pair draws larger.
 */
const UNIT_PLANS_TOP = { one: 265, two: 250 } as const;
const PLAN_GAP = 15;
/** The gap between rows. */
const ROW_GAP = 15;

/**
 * A unit row's height in design px for the rows drawn. The rows share the 630 above the
 * banner 15 apart: three rows of 200, two of 307.5. A lone row draws at two rows' height.
 */
export function rowHeight(drawnUnits: number): number {
  const rows = Math.min(UNIT_MAX, Math.max(2, drawnUnits));
  const room = PLANS_FOOT - ROWS_TOP - ROW_GAP * (rows - 1);
  return Math.floor((room / rows) * 4) / 4;
}

/** What an image value carries of its size: the size its slot shows it at, after its crop. */
type Sized = Pick<ImageValue, "width" | "height"> | null | undefined;

/**
 * The plan's height / width as its slot shows it, or null where the value carries no size
 * (a file not yet measured) or there is no plan: null leaves the turn to the loaded picture
 * (`PlanTurn.island.tsx`).
 */
export function planRatio(value: Sized): number | null {
  const width = value?.width ?? null;
  const height = value?.height ?? null;
  if (width === null || height === null || width <= 0 || height <= 0) return null;
  return height / width;
}

/** A plan box's size in design px. */
export type PlanBox = { width: number; height: number };

/**
 * A layout's plan box in design px. The one unit's plans share the room from under its specs
 * to the plans' foot: one plan takes it all, two split it 15 apart. A unit row's plan runs
 * from 16 under the row's rule to 16 over the next, beside the 169 px spec column. The boxes
 * `../section.tsx` and `../components/UnitPlans.tsx` draw are these sizes: change both
 * together, or a plan turns for a box it is not drawn in.
 */
export function planBox(layout: PlansLayout, drawn: number): PlanBox {
  if (layout === "units") return { width: 303, height: rowHeight(drawn) - 32 };
  if (drawn > 1) return { width: 500, height: (PLANS_FOOT - UNIT_PLANS_TOP.two - PLAN_GAP) / 2 };
  return { width: 500, height: PLANS_FOOT - UNIT_PLANS_TOP.one };
}

/**
 * How much larger a quarter turn must draw a plan before it turns: a plan near square
 * gains little and would turn its text for it, so it stays upright.
 */
const TURN_GAIN = 1.15;

/** How a plan draws in its box, stamped on its figure: turned a quarter, or upright. */
export type PlanOrientation = "turned" | "upright";

/**
 * Turned when a quarter turn draws the plan at least `TURN_GAIN` larger in its box, both
 * drawn `contain`. Ratios are height / width, the plan's and the box's.
 */
export function planOrientation(ratio: number | null, boxRatio: number): PlanOrientation | null {
  if (ratio === null || ratio <= 0 || boxRatio <= 0) return null;
  const upright = Math.min(1, boxRatio / ratio);
  const turned = Math.min(1 / ratio, boxRatio);
  return turned >= upright * TURN_GAIN ? "turned" : "upright";
}

/**
 * The floor pill's words for a unit's building floor as the listing printed it: a number
 * reads "Floor 3", a span "Floors 5 to 6", a named floor ("PH", "Ground") as printed; no
 * floor prints no pill.
 */
export function floorLabel(floor: string | null | undefined): string | null {
  const value = floor?.trim();
  if (!value) return null;
  if (/^\d+$/.test(value)) return `Floor ${value}`;
  if (/^\d/.test(value)) return `Floors ${value}`;
  return value;
}
