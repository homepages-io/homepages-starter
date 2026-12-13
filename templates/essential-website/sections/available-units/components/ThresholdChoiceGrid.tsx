"use client";

import type { ReactNode } from "react";

import { formatThresholdSteps } from "../lib/unit-filters";

/** "All" then one button per minimum count, the top one reading "N+"; `null` is All. */
export function ThresholdChoiceGrid({
  steps,
  value,
  noun,
  onSelect,
}: {
  steps: number[];
  value: number | null;
  noun: string;
  onSelect: (value: number | null) => void;
}): ReactNode {
  const options = formatThresholdSteps(steps);

  return (
    <div className="max-w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div role="group" aria-label={`Filter by ${noun}`} className="flex w-max items-center gap-2">
        <button
          type="button"
          aria-pressed={value === null}
          onClick={() => onSelect(null)}
          className={`h-12 shrink-0 rounded-control px-4 text-small font-medium leading-5 transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-muted ${value === null ? "bg-beige-2 text-ink" : "bg-divider text-ink hover:bg-beige-2"}`}
        >
          All
        </button>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            aria-label={`${option.label} ${noun}`}
            onClick={() => onSelect(option.value)}
            className={`h-12 min-w-[60px] shrink-0 rounded-control px-4 text-small font-medium leading-5 transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-muted ${value === option.value ? "bg-beige-2 text-ink" : "bg-divider text-ink hover:bg-beige-2"}`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
