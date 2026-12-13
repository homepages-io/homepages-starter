"use client";

import type { CSSProperties, ReactNode } from "react";

import closeIcon from "@/assets/close.svg";
import chevronDownIcon from "../assets/chevron-down.svg";
import filterIcon from "../assets/filter.svg";
import { hasUsableSizeRange, type SizeRange } from "../lib/size-range";
import { formatSizeRangeSummary, formatThresholdSummary, type FilterGroup, type UnitFilterState } from "../lib/unit-filters";
import { SizeRangeFilter } from "./SizeRangeFilter";
import { ThresholdChoiceGrid } from "./ThresholdChoiceGrid";

// The md+ filter row: one chip per filter, each opening a native popover anchored to it
// (styles.css positions it), so the chips work where the island does not hydrate. A set
// chip becomes its own remove button.

export function DesktopFilters({
  filters,
  bedroomSteps,
  bathroomSteps,
  sizeRange,
  sizeValues,
  totalCount,
  activeFilterCount,
  popoverId,
  className,
  onChange,
  onClear,
  onClearAll,
}: {
  filters: UnitFilterState;
  bedroomSteps: number[];
  bathroomSteps: number[];
  sizeRange: SizeRange | null;
  sizeValues: number[];
  totalCount: number;
  activeFilterCount: number;
  popoverId: (group: FilterGroup) => string;
  className: string;
  onChange: (filters: UnitFilterState) => void;
  onClear: (group: FilterGroup) => void;
  onClearAll: () => void;
}): ReactNode {
  return (
    <div className={`relative hidden flex-wrap items-center gap-3 md:flex lg:gap-3 ${className}`}>
      <span
        aria-live="polite"
        className={`flex h-11 items-center gap-2 rounded-control px-[1.125rem] text-small font-medium text-ink bp1440:h-12 ${activeFilterCount > 0 ? "bg-beige-2" : "bg-divider"}`}
      >
        <img src={filterIcon} alt="" aria-hidden="true" className="size-6" />
        <span>Filters ({activeFilterCount})</span>
        <span className="sr-only">{activeFilterCount === 1 ? "filter" : "filters"} set</span>
      </span>
      {bedroomSteps.length > 0 ? (
        <FilterAnchor id={popoverId("bedrooms")} group="bedrooms">
          <FilterChip
            label={formatThresholdSummary(filters.bedroomMin, bedroomSteps, "bedrooms")}
            active={filters.bedroomMin !== null}
            popoverId={popoverId("bedrooms")}
            group="bedrooms"
            onClear={filters.bedroomMin === null ? undefined : () => onClear("bedrooms")}
          />
          <FilterOptionsPopover
            id={popoverId("bedrooms")}
            group="bedrooms"
            filters={filters}
            bounds={sizeRange}
            steps={bedroomSteps}
            sizeValues={sizeValues}
            totalCount={totalCount}
            onChange={onChange}
          />
        </FilterAnchor>
      ) : null}
      {bathroomSteps.length > 0 ? (
        <FilterAnchor id={popoverId("bathrooms")} group="bathrooms">
          <FilterChip
            label={formatThresholdSummary(filters.bathroomMin, bathroomSteps, "bathrooms")}
            active={filters.bathroomMin !== null}
            popoverId={popoverId("bathrooms")}
            group="bathrooms"
            onClear={filters.bathroomMin === null ? undefined : () => onClear("bathrooms")}
          />
          <FilterOptionsPopover
            id={popoverId("bathrooms")}
            group="bathrooms"
            filters={filters}
            bounds={sizeRange}
            steps={bathroomSteps}
            sizeValues={sizeValues}
            totalCount={totalCount}
            onChange={onChange}
          />
        </FilterAnchor>
      ) : null}
      {hasUsableSizeRange(sizeRange) ? (
        <FilterAnchor id={popoverId("size")} group="size">
          <FilterChip
            label={formatSizeRangeSummary(filters, sizeRange)}
            active={filters.size !== null}
            popoverId={popoverId("size")}
            group="size"
            onClear={filters.size === null ? undefined : () => onClear("size")}
          />
          <FilterOptionsPopover
            id={popoverId("size")}
            group="size"
            filters={filters}
            bounds={sizeRange}
            steps={[]}
            sizeValues={sizeValues}
            totalCount={totalCount}
            onChange={onChange}
          />
        </FilterAnchor>
      ) : null}
      {activeFilterCount > 0 ? (
        <button
          type="button"
          onClick={onClearAll}
          className="ml-auto shrink-0 rounded-control text-small font-medium text-ink underline underline-offset-2 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-muted"
        >
          Clear filters
        </button>
      ) : null}
    </div>
  );
}

/** Names the CSS anchor its popover positions against (`--filter-anchor`, styles.css). */
function FilterAnchor({
  id,
  group,
  children,
}: {
  id: string;
  group: FilterGroup;
  children: ReactNode;
}): ReactNode {
  return (
    <div
      className="relative"
      data-filter-anchor={group}
      style={{ "--filter-anchor": `--${id}` } as CSSProperties}
    >
      {children}
    </div>
  );
}

/** `data-filter-trigger` / `data-filter-clear` are where the island returns focus when a filter closes. */
function FilterChip({
  label,
  active,
  group,
  popoverId,
  onClear,
}: {
  label: string;
  active: boolean;
  group: FilterGroup;
  popoverId: string;
  onClear?: () => void;
}): ReactNode {
  return (
    <div className={`flex h-11 items-center rounded-control bp1440:h-12 ${active ? "bg-muted" : "bg-divider hover:bg-beige-2"}`}>
      {active && onClear ? (
        <button
          type="button"
          data-filter-clear={group}
          onClick={onClear}
          aria-label={`Remove ${label} filter`}
          className="flex h-full min-w-0 items-center justify-between gap-2 rounded-control pl-6 pr-2 text-left text-small font-medium text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <span className="whitespace-nowrap">{label}</span>
          <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-control">
            <img src={closeIcon} alt="" aria-hidden="true" className="size-6" />
          </span>
        </button>
      ) : (
        <button
          type="button"
          data-filter-trigger={group}
          popoverTarget={popoverId}
          className="flex h-full min-w-0 items-center gap-2 pl-6 pr-4 text-left text-small font-medium text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-muted"
        >
          <span className="whitespace-nowrap">{label}</span>
          <img src={chevronDownIcon} alt="" aria-hidden="true" className="filter-chevron size-6 shrink-0" />
        </button>
      )}
    </div>
  );
}

function FilterOptionsPopover({
  id,
  group,
  filters,
  bounds,
  steps,
  sizeValues,
  totalCount,
  onChange,
}: {
  id: string;
  group: FilterGroup;
  filters: UnitFilterState;
  bounds: SizeRange | null;
  steps: number[];
  sizeValues: number[];
  totalCount: number;
  onChange: (filters: UnitFilterState) => void;
}): ReactNode {
  const title = group === "bedrooms" ? "Bedrooms" : group === "bathrooms" ? "Bathrooms" : "Size";
  const close = (): void => document.getElementById(id)?.hidePopover();
  function selectBedrooms(value: number | null): void {
    onChange({ ...filters, bedroomMin: value });
    close();
  }
  function selectBathrooms(value: number | null): void {
    onChange({ ...filters, bathroomMin: value });
    close();
  }
  function changeSize(size: SizeRange | null): void {
    onChange({ ...filters, size });
  }

  return (
    <div
      id={id}
      popover="auto"
      data-filter-popover={group}
      aria-label={`${title} filter`}
      className="filter-popover rounded-control bg-background p-3 text-ink shadow-filter-options"
    >
      {group === "bedrooms" ? (
        <ThresholdChoiceGrid
          steps={steps}
          value={filters.bedroomMin}
          noun="bedrooms"
          onSelect={selectBedrooms}
        />
      ) : group === "bathrooms" ? (
        <ThresholdChoiceGrid
          steps={steps}
          value={filters.bathroomMin}
          noun="bathrooms"
          onSelect={selectBathrooms}
        />
      ) : (
        <SizeRangeFilter
          bounds={bounds}
          values={sizeValues}
          totalCount={totalCount}
          value={filters.size}
          onChange={changeSize}
          idSuffix="desktop"
        />
      )}
    </div>
  );
}
