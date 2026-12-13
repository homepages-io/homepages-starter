"use client";

import { bindItems, Slot } from "@homepages/concrete";
import { type ReactNode, useRef } from "react";

import { formatPlainPrice } from "@/lib/format";
import { formatBedroomCount } from "@/lib/room-count";
import bathSpecIcon from "../assets/bath-spec.svg";
import bedSpecIcon from "../assets/bed-spec.svg";
import bulletSmallIcon from "../assets/bullet-small.svg";
import priceSpecIcon from "../assets/price-spec.svg";
import sizeIcon from "../assets/size.svg";
import { useCardMotion } from "../lib/card-motion";
import { formatCount, formatSqft } from "../lib/format";
import type { AvailableUnitsBindings, UnitRow } from "../UnitBrowser.island";
import { AgentContact } from "./AgentContact";
import { FloorPlanPreview } from "./FloorPlanPreview";
import { UnitDescription } from "./UnitDescription";
import { UnitSummary } from "./UnitSummary";

/**
 * One unit as a <details>: the island drives `open`, and before it hydrates the native
 * toggle still works, which styles.css follows on `[open]`.
 */
export function UnitCard({
  row,
  bindings,
  footerHref,
  expanded,
  accordionName,
  hasFollowingRow,
  canToggle,
  oneFloorLayout,
  takeoversEnabled,
  pageIndex,
  onToggle,
  onOpenFloorplan,
}: {
  row: UnitRow;
  bindings: AvailableUnitsBindings;
  footerHref?: string;
  expanded: boolean;
  /** Shared by every residence on one page: the browser keeps at most one of them open,
   *  before hydration as well as after. */
  accordionName: string;
  hasFollowingRow: boolean;
  canToggle: boolean;
  oneFloorLayout: boolean;
  takeoversEnabled: boolean;
  pageIndex?: number;
  onToggle: (index: number, expanded: boolean) => void;
  onOpenFloorplan: (row: UnitRow, plan: number) => void;
}): ReactNode {
  const features = bindItems(row.features);
  const detailsId = `available-unit-details-${row.index}`;
  const panelRef = useRef<HTMLDivElement>(null);
  useCardMotion(panelRef, expanded);
  // Under a summary row the body keeps its distance from it. The summary is one height
  // open or closed, so this gap carries the open card's spacing, as padding rather than
  // margin: a margin would collapse out of the sliding panel and its measured height.
  // A lone unit has no summary row (UnitSummary), so its body tops out padded like its sides.
  const bodyTop = canToggle ? "pt-6 lg:pt-3 bp1280:pt-6 bp1440:pt-8" : "pt-3 bp390:pt-4 md:pt-5 lg:pt-4 bp1440:pt-6";

  return (
    <Slot.Object
      slot={row}
      as="details"
      name={accordionName}
      open={expanded}
      data-unit-page={pageIndex}
      className={`unit-card group/card w-full min-w-0 overflow-hidden rounded-control bg-background transition-[margin] duration-480 ease-[cubic-bezier(0.25,1,0.5,1)] motion-reduce:transition-none ${expanded && hasFollowingRow ? "mb-4 lg:mb-0" : ""}`}
    >
      <UnitSummary
        row={row}
        detailsId={detailsId}
        expanded={expanded}
        canToggle={canToggle}
        oneFloorLayout={oneFloorLayout}
        onToggle={onToggle}
      />

      {/* The panel that slides. No display utility here: one would override the closed
          <details> hide. */}
      <div ref={panelRef}>
        <div
          id={detailsId}
          className={`${bodyTop} flex min-w-0 flex-col gap-6 overflow-hidden px-3 pb-3 bp390:px-4 bp390:pb-4 md:gap-6 md:px-5 md:pb-5 lg:gap-10 lg:px-4 lg:pb-4 bp1280:gap-0 bp1280:px-4 bp1280:pb-4 bp1440:grid bp1440:grid-cols-[minmax(0,1fr)_41.25rem] bp1440:grid-rows-[auto_minmax(0,1fr)] bp1440:gap-x-3 bp1440:gap-y-10 bp1440:px-6 bp1440:pb-6`}
        >
          <div className="grid w-full min-w-0 grid-cols-2 gap-2 overflow-hidden md:grid-cols-4 md:gap-2 lg:gap-3 bp1440:col-start-1 bp1440:row-start-1">
            <SpecCard icon={bedSpecIcon} label="Bedrooms">
              <Slot.Number slot={row.beds} as="span" format={formatBedroomCount} />
            </SpecCard>
            <SpecCard icon={bathSpecIcon} label="Bathrooms">
              <Slot.Number slot={row.baths} as="span" format={formatCount} />
            </SpecCard>
            <SpecCard icon={sizeIcon} label="Size">
              <Slot.Number slot={row.sqft} as="span" format={formatSqft} />
            </SpecCard>
            <SpecCard icon={priceSpecIcon} label="Price">
              <Slot.Text slot={row.price} as="span" format={formatPlainPrice} />
            </SpecCard>
          </div>

          <FloorPlanPreview row={row} takeoversEnabled={takeoversEnabled} onOpen={onOpenFloorplan} />

          <div className="flex flex-col gap-6 bp1280:max-w-[55.3125rem] bp1440:col-start-1 bp1440:row-start-2 bp1440:h-full bp1440:max-w-[42.5rem] bp1440:gap-8">
            <UnitDescription slot={row.description} id={`available-unit-description-${row.index}`} />

            <div className="flex flex-col gap-3 lg:gap-4">
              <h4 className="text-base font-medium leading-[1.4] lg:text-[1.25rem]">
                Features
              </h4>
              <Slot.List slot={row.features} as="ul" className="flex w-full min-w-0 flex-col max-lg:pb-1 lg:grid lg:grid-cols-2 lg:gap-x-3 lg:gap-y-3">
                {features.map((feature) => (
                  <li key={feature.index} className="flex min-w-0 items-center gap-2 border-b border-divider py-3 text-small leading-[1.4] first:pt-0 last:border-b-0 max-lg:last:pb-0 lg:pt-0 lg:pb-2.5 lg:[&:nth-last-child(-n+2)]:border-b-0 lg:[&:nth-last-child(-n+2)]:pb-0">
                    <img src={bulletSmallIcon} alt="" aria-hidden="true" className="size-1 shrink-0" />
                    <span className="min-w-0 break-words">{feature.value}</span>
                  </li>
                ))}
              </Slot.List>
            </div>

            <AgentContact agent={bindings.listing_agent} unitLabel={row.unit_label.value} footerHref={footerHref} />
          </div>
        </div>
      </div>
    </Slot.Object>
  );
}

function SpecCard({
  icon,
  label,
  children,
}: {
  icon: string;
  label: string;
  children: ReactNode;
}): ReactNode {
  return (
    <div className="relative flex min-h-[4.375rem] min-w-0 flex-col justify-between bg-blue p-2 text-ink bp390:min-h-[4.375rem] md:h-[6.875rem] md:min-h-0 md:p-3">
      <span className="text-small leading-[1.4] md:hidden">
        {label}
      </span>
      <div className="flex min-w-0 items-center justify-between gap-2 md:h-full md:flex-col md:items-start md:justify-between">
        <div className="flex min-w-0 flex-col">
          <span className="min-w-0 break-words text-lg font-medium leading-[1.4] lg:text-[1.25rem]">
            {children}
          </span>
          <span className="hidden text-small leading-[1.4] md:block">
            {label}
          </span>
        </div>
        <img src={icon} alt="" aria-hidden="true" className="size-5 shrink-0 md:order-first" />
      </div>
    </div>
  );
}
