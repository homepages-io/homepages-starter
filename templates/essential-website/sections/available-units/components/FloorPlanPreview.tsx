"use client";

import { Image, Slot } from "@homepages/concrete";
import { useState, type ReactNode } from "react";

import { FloorPlanGlyph, MediaPlaceholder } from "@/components/MediaPlaceholder";
import zoomIcon from "../assets/zoom-in.svg";
import { floorLabel, planAlt, planImage, unitPlans } from "../lib/floor-plans";
import type { UnitRow } from "../UnitBrowser.island";

// From lg up the rows are one template at every width: the plan's row takes whatever
// height the box has and the tab row keeps its content height, so the fixed-height box
// from 1280 up never shares its spare height with the tabs (two `auto` rows would).
const PREVIEW_CLASS =
  "grid h-auto w-full min-w-0 grid-cols-[minmax(0,1fr)_auto] grid-rows-[auto_auto_auto] items-stretch gap-2 overflow-hidden bg-white p-2 md:gap-3 lg:grid-rows-[minmax(0,1fr)_auto] lg:gap-[0.625rem] lg:p-4 bp1280:mb-6 bp1280:mt-8 bp1280:h-[36rem] bp1280:min-h-[22.5rem] bp1280:max-h-[36rem] bp1440:col-start-2 bp1440:row-span-2 bp1440:row-start-1 bp1440:m-0 bp1440:h-[42rem] bp1440:min-h-0 bp1440:max-h-none";

/** The open card's floor plans: one plan at a time, a tab per floor, and the fullscreen button. */
export function FloorPlanPreview({
  row,
  takeoversEnabled,
  onOpen,
}: {
  row: UnitRow;
  takeoversEnabled: boolean;
  onOpen: (row: UnitRow, plan: number) => void;
}): ReactNode {
  const plans = unitPlans(row.value.floor_plans);
  const [activePlan, setActivePlan] = useState(0);

  // No plan keeps the viewer's box, so the open card holds its two columns and a click
  // selects `floor_plans`.
  if (plans.length === 0) {
    return (
      <Slot.List slot={row.floor_plans} as="div" data-floorplan-preview="" className={PREVIEW_CLASS}>
        <MediaPlaceholder
          icon={<FloorPlanGlyph />}
          label="Floor plan coming soon"
          className="col-span-2 row-span-full aspect-square w-full text-ink/40 max-lg:md:size-[42rem] max-lg:md:justify-self-center bp1280:aspect-auto bp1280:size-full"
        />
      </Slot.List>
    );
  }

  return (
    <Slot.List slot={row.floor_plans} as="div" data-floorplan-preview="" className={PREVIEW_CLASS}>
      {/* From lg the bar hugs its tabs but never outgrows its column: past that width the tabs shrink and their labels truncate. */}
      {plans.length > 1 ? (
        <div data-floorplan-tabs="" className="col-span-2 col-start-1 row-start-1 flex w-full items-center justify-self-stretch gap-1 rounded-control bg-background p-1 lg:col-span-1 lg:row-start-2 lg:w-auto lg:max-w-full lg:justify-self-start">
          {plans.map((plan, index) => (
            <button
              key={`${plan.image.url}-${index}`}
              type="button"
              onClick={() => setActivePlan(index)}
              aria-pressed={index === activePlan}
              className={`h-11 min-w-0 flex-1 rounded-[0.125rem] px-2 text-small font-medium leading-[1.4] transition-colors hover:bg-divider focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-muted lg:flex-initial lg:px-6 ${index === activePlan ? "bg-divider text-ink" : "bg-background text-ink"}`}
            >
              {/* A tab is one line at its fixed height: a label the row cannot hold is cut with an ellipsis, never wrapped. */}
              <span className="block truncate">{floorLabel(plan, index)}</span>
            </button>
          ))}
        </div>
      ) : null}

      <div data-floorplan-image="" className="relative col-span-2 row-start-2 aspect-square h-auto w-full min-h-0 overflow-hidden bg-white lg:row-start-1 max-lg:md:size-[42rem] max-lg:md:justify-self-center bp1280:size-full bp1280:aspect-auto bp1280:py-2">
        {plans[activePlan] ? (
          <Image
            value={planImage(plans[activePlan]!)}
            alt={planAlt(plans[activePlan]!)}
            frame={false}
            fit="contain"
            sizes="(min-width: 1024px) 100vw, 18rem"
            className="size-full bg-white object-contain"
          />
        ) : null}
      </div>

      {/* editor-reason: don't advertise the fullscreen floor-plan takeover inside the editor canvas. */}
      {takeoversEnabled ? (
        <button
          type="button"
          aria-label="Open floor plan fullscreen"
          data-floorplan-zoom=""
          onClick={() => onOpen(row, activePlan)}
          className="col-start-2 row-start-3 grid size-6 shrink-0 place-items-center self-end rounded-control focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink lg:row-start-2"
        >
          <img src={zoomIcon} alt="" aria-hidden="true" className="size-5 lg:size-6" />
        </button>
      ) : null}
    </Slot.List>
  );
}
