"use client";

import { Slot } from "@homepages/concrete";
import type { ReactNode } from "react";

import { formatCurrencyCompactPrice, formatPlainPrice } from "@/lib/format";
import { formatBedroomCount, roomCountNoun } from "@/lib/room-count";
import accordionDownIcon from "../assets/accordion-down.svg";
import bathSpecIcon from "../assets/bath-spec.svg";
import bedSpecIcon from "../assets/bed-spec.svg";
import priceSpecIcon from "../assets/price-spec.svg";
import sizeIcon from "../assets/size.svg";
import { formatCount, formatSqft } from "../lib/format";
import type { UnitRow } from "../UnitBrowser.island";

// A unit card's <summary>: the unit's name with its beds, baths, size and price in the
// columns UnitLabels heads. A lone unit has nothing to toggle and nothing to tell apart,
// so its name row goes with the toggle, whatever the unit is called. The row is one
// height open or closed; opening fades the facts while the name's column eases wide
// (styles.css, on the card's motion state).

/** The name and facts columns (styles.css); the name's is narrower at bp425–bp512 when every unit is on one floor. */
export function unitColumnClasses(oneFloorLayout: boolean): string {
  return oneFloorLayout ? "unit-columns unit-columns--one-floor" : "unit-columns";
}

export function UnitSummary({
  row,
  detailsId,
  expanded,
  canToggle,
  oneFloorLayout,
  onToggle,
}: {
  row: UnitRow;
  detailsId: string;
  expanded: boolean;
  canToggle: boolean;
  oneFloorLayout: boolean;
  onToggle: (index: number, expanded: boolean) => void;
}): ReactNode {
  // Kept, though hidden: a <details> without a <summary> draws the browser's own.
  if (!canToggle) return <summary className="hidden" />;

  return (
    <summary
      aria-expanded={expanded}
      aria-controls={detailsId}
      onClick={(event) => {
        event.preventDefault();
        if (canToggle) onToggle(row.index, expanded);
      }}
      className={`flex min-h-[3.75rem] w-full cursor-pointer list-none items-center justify-between px-4 py-3 text-left focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink [&::-webkit-details-marker]:hidden group md:min-h-[3.75rem] bp390:min-h-[3.75rem] md:px-5 lg:px-5 max-md:bp390:py-[1.125rem] max-lg:md:py-[1.125rem] lg:py-5 bp1280:p-5 bp1440:px-6 bp1440:py-5 bp1280:min-h-0`}
    >
      <div className={`${unitColumnClasses(oneFloorLayout)} min-w-0 flex-1 items-center`}>
        {/* Fills its column, so the name widens with it as the facts give theirs up. */}
        <Slot.Text
          slot={row.unit_label}
          as="span"
          className="col-start-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap text-lg font-medium leading-[1.4] bp1280:overflow-visible bp1280:text-subtitle bp1440:text-subtitle"
        />
        {canToggle ? (
          <div
            data-unit-summary-facts=""
            className="col-start-2 grid w-full min-w-0 grid-cols-[3.125rem_3.125rem_5rem] gap-4 max-bp390:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_max-content] max-bp390:gap-2 max-bp390:pr-px max-lg:bp425:grid-cols-[3.125rem_3.125rem_auto] max-lg:md:grid-cols-[6.25rem_6.25rem_auto] max-lg:md:gap-8 lg:w-full lg:max-w-[40.625rem] lg:justify-self-center lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,0.95fr)_minmax(0,1fr)] lg:gap-8"
          >
            <CompactFact
              icon={bedSpecIcon}
              className="max-md:w-[3.125rem] max-lg:md:w-25"
              // "Studio" needs the phone column's whole width, and names the room itself.
              iconClassName={row.beds.value === 0 ? "max-md:hidden" : ""}
              shortSuffix={row.beds.value === 0 ? undefined : "Beds"}
              suffix={roomCountNoun(row.beds.value, "Bedroom", "Bedrooms", { studio: true }) ?? undefined}
            >
              <Slot.Number slot={row.beds} as="span" format={formatBedroomCount} />
            </CompactFact>
            <CompactFact
              icon={bathSpecIcon}
              className="max-md:w-[3.125rem] max-lg:md:w-25"
              shortSuffix="Baths"
              suffix={roomCountNoun(row.baths.value, "Bathroom", "Bathrooms") ?? undefined}
            >
              <Slot.Number slot={row.baths} as="span" format={formatCount} />
            </CompactFact>
            <CompactFact icon={sizeIcon} className="hidden lg:flex">
              <Slot.Number slot={row.sqft} as="span" format={formatSqft} />
            </CompactFact>
            <CompactFact
              icon={priceSpecIcon}
              className="max-bp425:w-max max-bp425:min-w-20 bp425:w-auto"
              truncate={false}
            >
              <Slot.Text slot={row.price} as="span">
                <span className="bp425:hidden">{formatCurrencyCompactPrice(row.price.value)}</span>
                <span className="hidden bp425:inline">{formatPlainPrice(row.price.value)}</span>
              </Slot.Text>
            </CompactFact>
          </div>
        ) : null}
      </div>
      {canToggle ? (
        <span className="grid size-6 shrink-0 place-items-center rounded-control bg-ink transition-colors duration-[0.28s] ease-out group-hover:bg-ink/80 motion-reduce:transition-none bp1440:size-8">
          <img src={accordionDownIcon} alt="" aria-hidden="true" className="unit-chevron size-4 bp1440:size-6" />
        </span>
      ) : null}
    </summary>
  );
}

function CompactFact({
  icon,
  iconClassName = "",
  className,
  shortSuffix,
  suffix,
  truncate = true,
  children,
}: {
  icon: string;
  iconClassName?: string;
  className: string;
  shortSuffix?: string;
  suffix?: string;
  truncate?: boolean;
  children: ReactNode;
}): ReactNode {
  return (
    <span className={`flex shrink-0 items-center gap-2 lg:w-full lg:min-w-0 lg:shrink lg:gap-3 ${className}`}>
      <span className={`grid size-6 shrink-0 place-items-center bg-divider lg:size-8 ${iconClassName}`}>
        <img src={icon} alt="" aria-hidden="true" className="size-4 lg:size-5" />
      </span>
      <span className={`min-w-0 ${truncate ? "max-bp425:truncate" : "max-bp425:overflow-visible max-bp425:whitespace-nowrap"} bp425:overflow-visible bp425:whitespace-nowrap text-small font-normal leading-[1.4] text-ink`}>
        {children}
        {shortSuffix ? <span className="hidden max-lg:md:inline">{` ${shortSuffix}`}</span> : null}
        {suffix ? <span className="hidden lg:inline">{` ${suffix}`}</span> : null}
      </span>
    </span>
  );
}
