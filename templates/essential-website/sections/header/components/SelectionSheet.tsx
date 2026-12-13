"use client";

// The visit form's picker: a bottom sheet below `lg`, and from `lg` a popup measured onto
// the dropdown that opened it. One element serves the date, time and unit pickers.

import { bindItems, Slot, type SlotBindingMap } from "@homepages/concrete";
import { type ReactNode, type RefObject, useLayoutEffect, useMemo, useRef, useState } from "react";

import arrowIcon from "@/assets/arrow.svg";
import {
  buildCalendarMonth,
  formatVisitTime,
  getVisitHours,
  isVisitDateSelectable,
  toLocalDateKey,
} from "../lib/visit-schedule";
import type { Header } from "../section";

export type SheetKind = "date" | "time" | "unit";
export type SheetAnchorRefs = Record<SheetKind, RefObject<HTMLButtonElement | null>>;
type DesktopSheetPosition = { left: number; top: number; width: number };
type UnitOptions = SlotBindingMap<typeof Header.schema>["unit_options"];

const DESKTOP_SHEET_GAP_PX = 12;
const SHEET_OPTION_CLASS =
  "flex h-12 w-full cursor-pointer items-center px-4 text-small text-ink hover:bg-divider focus-visible:bg-divider focus-visible:outline-none";

export function SelectionSheet({ sheet, unitOptions, anchorRefs, onChoose, onDismiss }: {
  sheet: SheetKind | null;
  unitOptions: UnitOptions;
  anchorRefs: SheetAnchorRefs;
  onChoose: (kind: SheetKind, value: string) => void;
  onDismiss: () => void;
}): ReactNode {
  const overlayRef = useRef<HTMLDivElement>(null);
  const [desktopPosition, setDesktopPosition] = useState<DesktopSheetPosition | null>(null);
  const now = new Date();
  const [visibleMonth, setVisibleMonth] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1));
  const weeks = useMemo(
    () => buildCalendarMonth(visibleMonth.getFullYear(), visibleMonth.getMonth()),
    [visibleMonth],
  );
  // Below `lg` the grid always draws six weeks; the desktop popup draws the sixth, and
  // grows to fit it, only when the month reaches into it.
  const sixthWeekInMonth = weeks[5]?.some((day) => day.getMonth() === visibleMonth.getMonth()) ?? false;
  const units = bindItems(unitOptions);
  const monthLabel = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(visibleMonth);
  const canGoBack = visibleMonth > new Date(now.getFullYear(), now.getMonth(), 1);

  useLayoutEffect(() => {
    function measureDesktopPosition(): void {
      if (!sheet) {
        setDesktopPosition(null);
        return;
      }
      if (!window.matchMedia("(min-width: 64rem)").matches) {
        setDesktopPosition(null);
        return;
      }
      const trigger = anchorRefs[sheet].current;
      const overlay = overlayRef.current;
      if (!trigger || !overlay) {
        setDesktopPosition(null);
        return;
      }
      const overlayRect = overlay.getBoundingClientRect();
      const triggerRect = trigger.getBoundingClientRect();
      setDesktopPosition({
        left: triggerRect.left - overlayRect.left,
        top: triggerRect.bottom - overlayRect.top + DESKTOP_SHEET_GAP_PX,
        width: triggerRect.width,
      });
    }

    measureDesktopPosition();
    const observer = new ResizeObserver(measureDesktopPosition);
    if (overlayRef.current) observer.observe(overlayRef.current);
    const trigger = sheet ? anchorRefs[sheet].current : null;
    if (trigger) observer.observe(trigger);
    window.addEventListener("resize", measureDesktopPosition);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measureDesktopPosition);
    };
  }, [anchorRefs, sheet]);

  function choose(kind: SheetKind, value: string): void {
    onChoose(kind, value);
    onDismiss();
  }

  function renderDayButton(day: Date): ReactNode {
    const selectable = isVisitDateSelectable(day, now);
    const inMonth = day.getMonth() === visibleMonth.getMonth();
    const key = toLocalDateKey(day);
    return (
      <button
        key={key}
        type="button"
        disabled={!selectable}
        className={`grid shrink-0 place-items-center rounded-control text-small size-10 enabled:cursor-pointer enabled:hover:bg-divider focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-muted disabled:cursor-not-allowed md:max-lg:size-8 lg:h-5 lg:w-6 ${inMonth ? "text-ink" : "text-ink/20"} disabled:text-ink/20`}
        onClick={() => choose("date", key)}
      >
        {day.getDate()}
      </button>
    );
  }

  return (
    <div ref={overlayRef} hidden={sheet === null} className="fixed inset-0 z-[60] flex items-end justify-center lg:absolute lg:inset-0 lg:items-start lg:justify-start">
      <button type="button" aria-label="Close selection" className="absolute inset-0 bg-ink/60 backdrop-blur-[0.625rem] lg:bg-transparent lg:backdrop-blur-none" onClick={onDismiss} />
      <div
        style={desktopPosition ? { left: desktopPosition.left, top: desktopPosition.top, width: desktopPosition.width } : undefined}
        className={`relative z-10 flex w-full flex-col max-lg:overflow-clip lg:overflow-visible rounded-t-control bg-background lg:shadow-sheet lg:absolute lg:max-h-none lg:rounded-control ${sheet === "unit" ? "max-h-[55dvh] md:max-lg:h-[25rem] md:max-lg:max-h-[25rem]" : "max-h-[55dvh]"} ${sheet === "date"
          ? `${sixthWeekInMonth ? "lg:h-54 lg:max-h-54" : "lg:h-50 lg:max-h-50"} lg:overflow-hidden`
          : sheet === "time"
            ? "lg:h-40"
            : "lg:h-58.25"
          }`}
      >
        <div className={`min-h-0 flex-1 overflow-y-auto rounded-t-control py-2 lg:rounded-control lg:pt-0 ${sheet === "date" ? "lg:pb-0 lg:overflow-hidden" : "lg:pb-2"}`}>
          <div hidden={sheet !== "date"} className="px-2 py-4 md:max-lg:px-3 lg:flex lg:h-full lg:flex-col lg:justify-between lg:overflow-hidden lg:px-4 lg:py-4">
            <div className="mb-1 flex h-8 shrink-0 items-center justify-between md:max-lg:mb-3 lg:mb-0 lg:h-6">
              <button
                type="button"
                aria-label="Previous month"
                disabled={!canGoBack}
                className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-control disabled:cursor-not-allowed disabled:opacity-20 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-muted md:max-lg:size-8 lg:size-6"
                onClick={() => setVisibleMonth((month) => new Date(month.getFullYear(), month.getMonth() - 1, 1))}
              >
                <img src={arrowIcon} alt="" className="size-3 rotate-90" />
              </button>
              <p className="flex-1 text-center text-sm font-medium leading-[1.4] text-ink lg:text-small lg:leading-none">{monthLabel}</p>
              <button
                type="button"
                aria-label="Next month"
                className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-control focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-muted md:max-lg:size-8 lg:size-6"
                onClick={() => setVisibleMonth((month) => new Date(month.getFullYear(), month.getMonth() + 1, 1))}
              >
                <img src={arrowIcon} alt="" className="size-3 -rotate-90" />
              </button>
            </div>
            <div className="min-h-0 flex-1 flex-col gap-y-1 text-center text-small md:max-lg:gap-y-3 lg:flex lg:shrink-0 lg:flex-none lg:gap-y-2 lg:overflow-hidden">
              {weeks.map((week, weekIndex) => (
                <div
                  key={weekIndex}
                  className={`flex justify-between${weekIndex >= 5 && !sixthWeekInMonth ? " lg:hidden" : ""}`}
                >
                  {week.map((day) => renderDayButton(day))}
                </div>
              ))}
            </div>
          </div>
          <div hidden={sheet !== "time"} className="lg:py-2">
            {getVisitHours().map((hour) => (
              <button key={hour} type="button" className={SHEET_OPTION_CLASS} onClick={() => choose("time", hour)}>
                {formatVisitTime(hour)}
              </button>
            ))}
          </div>
          <div hidden={sheet !== "unit"}>
            <Slot.List slot={unitOptions} as="ul" className="lg:py-2">
              {units.map((item) => (
                <Slot.Object key={item.index} slot={item} as="li">
                  <button
                    type="button"
                    className={`${SHEET_OPTION_CLASS} text-left`}
                    onClick={() => choose("unit", item.name.value || `Unit ${item.index + 1}`)}
                  >
                    {item.name.value || `Unit ${item.index + 1}`}
                  </button>
                </Slot.Object>
              ))}
              {!unitOptions.present ? <li className="px-4 py-5 text-small text-ink/40">No units available.</li> : null}
            </Slot.List>
          </div>
        </div>
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-[7.179875rem] bg-gradient-to-t from-background to-transparent${sheet === "date" ? " lg:hidden" : ""}`}
        />
      </div>
    </div>
  );
}
