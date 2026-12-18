import { bindItems, type ItemBinding, Slot, slotAddress } from "@homepages/concrete";
import type { ReactNode } from "react";

import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { type PlansLayout, planOrientation, planRatio, rowHeight } from "../lib/plan-layout";
import PlanTurn from "../PlanTurn.island";
import type { Right } from "../section";
import { PlanGlyph } from "./icons";

type Unit = ItemBinding<typeof Right.schema.slots.units>;
const planItemsOf = (unit: Unit) => bindItems(unit.plans);
type Plan = ReturnType<typeof planItemsOf>[number];

type Props = {
  unit: Unit;
  layout: PlansLayout;
  /** The indexes of this unit's plans the layout draws; none hides the unit, still mounted. */
  plans: readonly number[];
  /** How many units the rows draw: two units' rows are taller than three's. */
  drawnUnits: number;
  /** The plan box's height / width (`planBox`), which decides whether a plan turns. */
  boxRatio: number;
};

/** `rowHeight`'s values as utilities: Tailwind generates only a class it reads whole. */
const ROW_HEIGHT_CLASS: Readonly<Record<string, string>> = {
  "200": "h-200",
  "307.5": "h-307.5",
};

/**
 * The one unit's plans list, against the unit's box at 143: a lone plan from 265, a pair from
 * 250, each to the plans' foot at 780. `planBox` holds the same sizes.
 */
const UNIT_PLANS_BOX = { one: "top-122 h-515", two: "top-107 h-530" } as const;

// One unit on the plans page. As the one unit, its name and specs lead and its plans share
// the room below: one plan takes it all, aligned to its top; two split it. As one of several,
// a row: the unit's floor, name and specs on the left, its first plan on the right. Each box
// takes the room its layout leaves (`planBox` in ../lib/plan-layout.ts holds the same sizes).
// Plans draw `contain`; one that draws larger turned turns a quarter.
export function UnitPlans({ unit, layout, plans, drawnUnits, boxRatio }: Props): ReactNode {
  const items = planItemsOf(unit);
  const drawn = new Set(plans);
  const alt = unit.name.value || "Floor plan";

  // Not drawn: every field stays mounted, hidden.
  if (drawn.size === 0) {
    return (
      <Slot.Object slot={unit} as="div" className="hidden">
        <Slot.Text slot={unit.floor} as="p" />
        <Slot.Text slot={unit.name} as="h3" />
        <UnitSpecs unit={unit} className="" />
        <Slot.List slot={unit.plans} as="div">
          {items.map((plan) => (
            <PlanFigure key={plan.index} plan={plan} alt={alt} drawn={false} boxRatio={boxRatio} className="" />
          ))}
        </Slot.List>
      </Slot.Object>
    );
  }

  if (layout === "unit") {
    const alone = drawn.size === 1;
    return (
      <Slot.Object slot={unit} as="div" className="relative size-full">
        {/* The rows' floor pill; the one unit's page prints none. */}
        <Slot.Text slot={unit.floor} as="p" hidden />
        <div className="flex gap-25 border-t border-ink-rule pt-15">
          <Slot.Text slot={unit.name} as="h3" className="min-w-0 flex-1 text-residence leading-residence tracking-residence" />
          <UnitSpecs unit={unit} className="min-w-0 flex-1 text-note leading-residence" />
        </div>
        <Slot.List slot={unit.plans} as="div" className={`absolute inset-x-0 flex flex-col gap-15 ${UNIT_PLANS_BOX[alone ? "one" : "two"]}`}>
          {items.map((plan, index) => (
            <PlanFigure key={plan.index} plan={plan} alt={alt} drawn={drawn.has(index)} boxRatio={boxRatio} className="min-h-0 flex-1" alignTop={alone} />
          ))}
        </Slot.List>
      </Slot.Object>
    );
  }

  // A row. The figure is unpositioned, so its plan box places against the row: from 16 under
  // the row's rule to 16 over the next, beside the spec column.
  const height = ROW_HEIGHT_CLASS[String(rowHeight(drawnUnits))] ?? "";
  return (
    <Slot.Object slot={unit} as="div" className={`relative border-t border-ink-rule ${height}`}>
      <div className="absolute top-16 left-0 flex w-169 flex-col items-start gap-15">
        {/* The design's floor pill: 8 over and under the cap height, 12 aside. */}
        <Slot.Text slot={unit.floor} as="p" className={unit.floor.value ? "rounded-tile bg-ink px-12 py-8 text-note leading-none text-white [text-box:trim-both_cap_alphabetic]" : "hidden"} />
        <Slot.Text slot={unit.name} as="h3" className="text-residence leading-residence tracking-residence" />
        <UnitSpecs unit={unit} className="w-163 text-row leading-row tracking-spec" />
      </div>
      <Slot.List slot={unit.plans} as="div" className="absolute inset-0">
        {items.map((plan, index) => (
          <PlanFigure key={plan.index} plan={plan} alt={alt} drawn={drawn.has(index)} boxRatio={boxRatio} className="" boxClassName="absolute top-16 bottom-16 left-196 w-303" alignEnd />
        ))}
      </Slot.List>
    </Slot.Object>
  );
}

// The design's spec column: an uppercase label at the left, its figure at the right. A unit
// the listing gave no figure for drops that line.
function UnitSpecs({ unit, className }: { unit: Unit; className: string }): ReactNode {
  const line = (present: boolean): string => (present ? "flex justify-between gap-15" : "hidden");
  return (
    <dl className={`uppercase text-ink-dim ${className}`}>
      <div className={line(unit.sqft.value !== null)}>
        <dt>Interior sf</dt>
        <Slot.Number slot={unit.sqft} as="dd" className="text-right" />
      </div>
      <div className={line(unit.beds.value !== null)}>
        <dt>Bed</dt>
        <Slot.Number slot={unit.beds} as="dd" className="text-right" />
      </div>
      <div className={line(unit.baths.value !== null)}>
        <dt>Bath</dt>
        <Slot.Number slot={unit.baths} as="dd" className="text-right" />
      </div>
      <div className={line(unit.parking.value !== null)}>
        <dt>Parking</dt>
        <Slot.Number slot={unit.parking} as="dd" className="text-right" />
      </div>
    </dl>
  );
}

type PlanFigureProps = {
  plan: Plan;
  /** The plan's alternative text: its unit's name. */
  alt: string;
  /** Whether the layout draws this plan; an undrawn one is mounted hidden and never measured. */
  drawn: boolean;
  /** The plan box's height / width. */
  boxRatio: number;
  /** The figure's size in the layout's flow, when drawn. */
  className: string;
  /** The plan's box; fills the figure when omitted. */
  boxClassName?: string;
  /** Align the plan to the box's right edge, as the unit rows draw it. */
  alignEnd?: boolean;
  /**
   * The one unit's lone plan: upright and aligned to the box's top, so a wide plan sits
   * right under the specs. Its box is near square, so a turn would gain little and would
   * stand a wide plan on its end.
   */
  alignTop?: boolean;
};

// A plan that draws larger turned turns a quarter counter-clockwise (the user's call: plan
// size over upright text). On `data-plan-orientation="turned"` the image takes the box's
// swapped size (`100cqh` x `100cqw`, the box a size container), centred, and the turn lays
// it back over the box. Once turned its `object-bottom` is the box's right edge.
const TURNED =
  "group-data-[plan-orientation=turned]/plan:absolute group-data-[plan-orientation=turned]/plan:top-1/2 group-data-[plan-orientation=turned]/plan:left-1/2 group-data-[plan-orientation=turned]/plan:h-[100cqw] group-data-[plan-orientation=turned]/plan:w-[100cqh] group-data-[plan-orientation=turned]/plan:max-w-none group-data-[plan-orientation=turned]/plan:-translate-x-1/2 group-data-[plan-orientation=turned]/plan:-translate-y-1/2 group-data-[plan-orientation=turned]/plan:-rotate-90";
const ALIGN_END = "object-right group-data-[plan-orientation=turned]/plan:object-bottom";
const ALIGN_TOP = "object-top";

// One plan, `contain` in its box, with the null state over an empty one. The figure's
// `data-plan-orientation` is stamped here where the value carries the plan's size, and by
// ../PlanTurn.island.tsx from the loaded picture where it does not.
function PlanFigure({ plan, alt, drawn, boxRatio, className, boxClassName = "relative size-full", alignEnd = false, alignTop = false }: PlanFigureProps): ReactNode {
  const turnable = !alignTop;
  // A PDF plan is sized by its first page, its preview.
  const media = plan.media.value;
  const orientation = turnable ? planOrientation(planRatio(media?.option === "image" ? media.value : media?.option === "document" ? media.value.poster : null), boxRatio) : null;
  const fit = `size-full ${TURNED} ${alignEnd ? ALIGN_END : alignTop ? ALIGN_TOP : ""}`;
  return (
    <Slot.Object slot={plan} as="figure" className={drawn ? `group/plan ${className}` : "hidden"} data-plan-orientation={orientation ?? undefined}>
      <div className={`${boxClassName} overflow-hidden [container-type:size]`}>
        <Slot.Image slot={plan.media} alt={alt} frame={false} fit="contain" className={plan.media.present ? fit : `concrete-image-frame ${fit}`} />
        {plan.media.present ? null : <MediaPlaceholder icon={<PlanGlyph className="size-20" />} label="Floor plan coming soon" className="pointer-events-none absolute inset-0 text-ink-dim" />}
      </div>
      {drawn && turnable && plan.media.value ? <PlanTurn src={slotAddress(plan.media)} boxRatio={boxRatio} /> : null}
    </Slot.Object>
  );
}
