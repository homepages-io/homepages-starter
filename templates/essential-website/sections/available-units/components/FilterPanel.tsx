"use client";

import type { ReactNode } from "react";

import closeIcon from "@/assets/close.svg";
import { hasUsableSizeRange, type SizeRange } from "../lib/size-range";
import type { UnitFilterState } from "../lib/unit-filters";
import { SizeRangeFilter } from "./SizeRangeFilter";
import { ThresholdChoiceGrid } from "./ThresholdChoiceGrid";

/** Every filter in one column: the small-screen sheet, and the inline panel the canvas shows. */
export function FilterPanel({
  filters,
  bedroomSteps,
  bathroomSteps,
  sizeRange,
  sizeValues,
  totalCount,
  onChange,
  onClose,
  onClear,
}: {
  filters: UnitFilterState;
  bedroomSteps: number[];
  bathroomSteps: number[];
  sizeRange: SizeRange | null;
  sizeValues: number[];
  totalCount: number;
  onChange: (filters: UnitFilterState) => void;
  onClose: () => void;
  onClear: () => void;
}): ReactNode {
  function selectBedrooms(bedroomMin: number | null): void {
    onChange({ ...filters, bedroomMin });
  }
  function selectBathrooms(bathroomMin: number | null): void {
    onChange({ ...filters, bathroomMin });
  }
  function changeSize(size: SizeRange | null): void {
    onChange({ ...filters, size });
  }

  return (
    <div className="mx-auto w-full max-w-[28rem] bp512:max-w-none">
      <div className="mb-5 flex h-8 items-center justify-between gap-4">
        <p className="text-base font-medium leading-[1.375rem]">Filters</p>
        {/* -mr-2.5: the button's padding and the icon's own inset leave the X glyph
            ~10px short of the column's edge; pull it flush with the controls below. */}
        <button type="button" onClick={onClose} aria-label="Close filters" className="-mr-2.5 grid size-8 shrink-0 place-items-center rounded-control focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink">
          <img src={closeIcon} alt="" aria-hidden="true" className="size-5" />
        </button>
      </div>

      <div className="space-y-5">
        {bedroomSteps.length > 0 ? (
          <fieldset className="flex min-w-0 flex-col">
            <legend className="text-small font-normal leading-5 text-ink">Bedrooms</legend>
            <div className="mt-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <ThresholdChoiceGrid
                steps={bedroomSteps}
                value={filters.bedroomMin}
                noun="bedrooms"
                onSelect={selectBedrooms}
              />
            </div>
          </fieldset>
        ) : null}

        {bathroomSteps.length > 0 ? (
          <fieldset className="flex min-w-0 flex-col">
            <legend className="text-small font-normal leading-5 text-ink">Bathrooms</legend>
            <div className="mt-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <ThresholdChoiceGrid
                steps={bathroomSteps}
                value={filters.bathroomMin}
                noun="bathrooms"
                onSelect={selectBathrooms}
              />
            </div>
          </fieldset>
        ) : null}

        {hasUsableSizeRange(sizeRange) ? (
          <fieldset className="flex min-w-0 flex-col">
            <legend className="text-small font-normal leading-5 text-ink">Size</legend>
            <div className="mt-2">
              <SizeRangeFilter
                bounds={sizeRange}
                values={sizeValues}
                totalCount={totalCount}
                value={filters.size}
                onChange={changeSize}
                idSuffix="sheet"
              />
            </div>
          </fieldset>
        ) : null}
      </div>

      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={onClear}
          className="h-12 flex-1 rounded-control border border-ink/16 px-4 text-small font-medium leading-5 text-ink transition-colors hover:bg-divider focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          Clear filters
        </button>
        <button
          type="button"
          onClick={onClose}
          className="h-12 flex-1 rounded-control bg-ink px-4 text-small font-medium leading-5 text-background transition-colors hover:bg-ink/80 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          Show results
        </button>
      </div>
    </div>
  );
}
