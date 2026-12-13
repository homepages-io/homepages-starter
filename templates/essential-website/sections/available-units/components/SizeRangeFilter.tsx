"use client";

import { useIslandId } from "@homepages/concrete";
import { useEffect, useMemo, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";

import { formatCount, formatSizeRange } from "../lib/format";
import { deriveSizeSnapPoints, hasUsableSizeRange, stepSizeSnapValue, type SizeRange } from "../lib/size-range";

// Two range inputs over one track. Dragging moves freely; release and the keys snap
// to the size ladder (../lib/size-range.ts), and a range spanning the bounds commits
// as no filter.

const RANGE_INPUT_CLASS =
  "pointer-events-none absolute inset-0 z-20 w-full cursor-pointer appearance-none bg-transparent " +
  "[&::-webkit-slider-runnable-track]:my-[19px] [&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:bg-transparent " +
  "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:mt-[-19px] [&::-webkit-slider-thumb]:size-[44px] [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[14px] [&::-webkit-slider-thumb]:border-transparent [&::-webkit-slider-thumb]:bg-clip-content [&::-webkit-slider-thumb]:bg-ink [&::-webkit-slider-thumb]:active:cursor-grabbing " +
  "[&::-moz-range-track]:h-1.5 [&::-moz-range-track]:bg-transparent " +
  "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-[44px] [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[14px] [&::-moz-range-thumb]:border-transparent [&::-moz-range-thumb]:bg-clip-content [&::-moz-range-thumb]:bg-ink [&::-moz-range-thumb]:active:cursor-grabbing " +
  "focus-visible:outline-none [&:focus-visible::-webkit-slider-thumb]:outline-2 [&:focus-visible::-webkit-slider-thumb]:outline-solid [&:focus-visible::-webkit-slider-thumb]:outline-offset-2 [&:focus-visible::-webkit-slider-thumb]:outline-ink [&:focus-visible::-moz-range-thumb]:outline-2 [&:focus-visible::-moz-range-thumb]:outline-solid [&:focus-visible::-moz-range-thumb]:outline-offset-2 [&:focus-visible::-moz-range-thumb]:outline-ink";

export function SizeRangeFilter({
  bounds,
  values,
  totalCount,
  value,
  onChange,
  idSuffix,
}: {
  bounds: SizeRange | null;
  values: number[];
  totalCount: number;
  value: SizeRange | null;
  onChange: (value: SizeRange | null) => void;
  idSuffix: string;
}): ReactNode {
  const rangeBounds = bounds ?? { min: 0, max: 0 };
  const snapPoints = useMemo(() => deriveSizeSnapPoints(bounds), [bounds]);
  const committedLow = value?.min ?? rangeBounds.min;
  const committedHigh = value?.max ?? rangeBounds.max;
  const [low, setLow] = useState(committedLow);
  const [high, setHigh] = useState(committedHigh);
  const idBase = `${useIslandId()}-available-units-size-${idSuffix}`;
  const disabled = !hasUsableSizeRange(bounds);

  useEffect(() => {
    setLow(committedLow);
    setHigh(committedHigh);
  }, [committedHigh, committedLow]);

  function nearestSnap(valueToSnap: number): number {
    if (snapPoints.length === 0) return valueToSnap;
    return snapPoints.reduce((best, point) => (
      Math.abs(point - valueToSnap) < Math.abs(best - valueToSnap) ? point : best
    ), snapPoints[0]!);
  }

  function commitRange(nextLow: number, nextHigh: number): void {
    const snappedLow = nearestSnap(nextLow);
    const snappedHigh = nearestSnap(nextHigh);
    setLow(snappedLow);
    setHigh(snappedHigh);
    if (snappedLow <= rangeBounds.min && snappedHigh >= rangeBounds.max) {
      onChange(null);
      return;
    }
    onChange({ min: snappedLow, max: snappedHigh });
  }

  function onThumbKeyDown(thumb: "min" | "max", event: ReactKeyboardEvent<HTMLInputElement>): void {
    const isMin = thumb === "min";
    const current = isMin ? low : high;
    const other = isMin ? high : low;
    let next: number;

    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      next = stepSizeSnapValue(current, 1, thumb, other, bounds);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      next = stepSizeSnapValue(current, -1, thumb, other, bounds);
    } else if (event.key === "PageUp" || event.key === "PageDown") {
      const direction = event.key === "PageUp" ? 1 : -1;
      const firstStep = stepSizeSnapValue(current, direction, thumb, other, bounds);
      next = stepSizeSnapValue(firstStep, direction, thumb, other, bounds);
    } else if (event.key === "Home") {
      next = isMin
        ? rangeBounds.min
        : snapPoints.find((point) => point >= low) ?? rangeBounds.max;
    } else if (event.key === "End") {
      next = isMin
        ? [...snapPoints].reverse().find((point) => point <= high) ?? rangeBounds.min
        : rangeBounds.max;
    } else {
      return;
    }

    event.preventDefault();
    const nextLow = isMin ? Math.min(next, high) : low;
    const nextHigh = isMin ? high : Math.max(next, low);
    setLow(nextLow);
    setHigh(nextHigh);
    commitRange(nextLow, nextHigh);
  }

  const isFullRange = low <= rangeBounds.min && high >= rangeBounds.max;
  const matchCount = values.filter((size) => size >= low && size <= high).length;
  const countLabel = isFullRange
    ? `All ${totalCount} residences`
    : `${matchCount} of ${totalCount} residences match`;

  return (
    <div role="group" aria-label="Filter by size" className="flex w-full flex-col gap-4">
      <div className="flex flex-col gap-1">
        <p className="whitespace-nowrap text-[20px] font-medium leading-[30px] tabular-nums text-ink">
          {isFullRange ? "Any size" : formatSizeRange(low, high)}
        </p>
        <p aria-live="polite" className="text-small font-normal leading-5 text-ink/60">{countLabel}</p>
      </div>
      <RangeTrack low={low} high={high} min={rangeBounds.min} max={rangeBounds.max}>
        <label className="sr-only" htmlFor={`${idBase}-min`}>Minimum size</label>
        <input
          id={`${idBase}-min`}
          type="range"
          min={rangeBounds.min}
          max={rangeBounds.max}
          step={1}
          value={low}
          disabled={disabled}
          onChange={(event) => setLow(Math.min(Number(event.currentTarget.value), high))}
          onPointerUp={() => commitRange(low, high)}
          onPointerCancel={() => commitRange(low, high)}
          onKeyDown={(event) => onThumbKeyDown("min", event)}
          className={RANGE_INPUT_CLASS}
        />
        <label className="sr-only" htmlFor={`${idBase}-max`}>Maximum size</label>
        <input
          id={`${idBase}-max`}
          type="range"
          min={rangeBounds.min}
          max={rangeBounds.max}
          step={1}
          value={high}
          disabled={disabled}
          onChange={(event) => setHigh(Math.max(Number(event.currentTarget.value), low))}
          onPointerUp={() => commitRange(low, high)}
          onPointerCancel={() => commitRange(low, high)}
          onKeyDown={(event) => onThumbKeyDown("max", event)}
          className={RANGE_INPUT_CLASS}
        />
      </RangeTrack>
      <div className="-mt-2 flex items-center justify-between text-small font-normal leading-5 text-ink/60">
        <span>{formatCount(rangeBounds.min)}</span>
        <span>{formatCount(rangeBounds.max)}</span>
      </div>
    </div>
  );
}

function RangeTrack({
  low,
  high,
  min,
  max,
  children,
}: {
  low: number;
  high: number;
  min: number;
  max: number;
  children: ReactNode;
}): ReactNode {
  const span = Math.max(max - min, 1);
  const lowPosition = ((low - min) / span) * 100;
  const highPosition = ((high - min) / span) * 100;
  const lowRatio = lowPosition / 100;
  const selectedRatio = Math.max(0, highPosition - lowPosition) / 100;
  // Thumb centre to thumb centre: the fill runs under both dots instead of stopping
  // at their edges, where its rounded cap would pinch against the circle.
  const fillWidth = `max(0px, calc(${String(selectedRatio * 100)}% - ${String(44 * selectedRatio)}px))`;

  return (
    // The thumbs' 14px transparent borders keep a 44px touch target around the 16px
    // dot; the track bleeds by that much so the dots sit flush with the text column.
    <div data-range-track="" className="relative -mx-3.5 h-11">
      <span
        aria-hidden="true"
        className="absolute inset-x-3.5 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-beige-2"
      />
      <span
        aria-hidden="true"
        data-range-track-active=""
        style={{
          left: `calc(${String(lowRatio * 100)}% + ${String(22 - 44 * lowRatio)}px)`,
          width: fillWidth,
        }}
        className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-ink"
      />
      {children}
    </div>
  );
}
