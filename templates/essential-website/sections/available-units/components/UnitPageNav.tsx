"use client";

import type { ReactNode } from "react";

import paginationArrowDesktopDisabledIcon from "../assets/pagination-arrow-desktop-disabled.svg";
import paginationArrowDesktopIcon from "../assets/pagination-arrow-desktop.svg";
import paginationArrowIcon from "../assets/pagination-arrow.svg";

// One pager per page, shown with its page: a page turn is a <label> for the target page's
// radio, so paging works where the island does not hydrate (the editor canvas).

const PAGE_TURN_CLASS =
  "grid size-6 cursor-pointer place-items-center rounded-control bg-ink transition-colors hover:bg-ink/80 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-default disabled:bg-divider disabled:opacity-40 bp1440:size-8";

export function UnitPageNav({
  pageIndex,
  pageCount,
  tabId,
  fieldId,
  className,
  onJump,
}: {
  pageIndex: number;
  pageCount: number;
  tabId: (pageIndex: number) => string;
  fieldId: string;
  className: string;
  onJump: (pageIndex: number) => void;
}): ReactNode {
  return (
    <nav
      aria-label="Available residences pages"
      data-unit-page={pageIndex}
      className={`flex items-center justify-center gap-3 pt-2 lg:pt-4 ${className}`}
    >
      <div className="flex items-center gap-1">
        <PageTurn
          label="Previous page"
          direction="previous"
          disabled={pageIndex === 0}
          targetId={pageIndex === 0 ? undefined : tabId(pageIndex - 1)}
        />
        <div className="flex items-center gap-0 text-small leading-[1.4] bp1440:text-base">
          <label className="sr-only" htmlFor={fieldId}>Current page</label>
          <input
            id={fieldId}
            type="number"
            min={1}
            max={pageCount}
            defaultValue={pageIndex + 1}
            onChange={(event) => {
              const parsed = Number(event.currentTarget.value);
              if (Number.isInteger(parsed) && parsed >= 1 && parsed <= pageCount) onJump(parsed - 1);
            }}
            onBlur={(event) => { event.currentTarget.value = String(pageIndex + 1); }}
            className="min-w-[1ch] w-[2ch] appearance-none border-0 bg-transparent p-0 text-center text-small leading-[1.4] text-ink tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-muted bp1440:text-base"
          />
          <span>of {pageCount}</span>
        </div>
      </div>
      <PageTurn
        label="Next page"
        direction="next"
        disabled={pageIndex >= pageCount - 1}
        targetId={pageIndex >= pageCount - 1 ? undefined : tabId(pageIndex + 1)}
      />
    </nav>
  );
}

function PageTurn({
  label,
  direction,
  disabled,
  targetId,
}: {
  label: string;
  direction: "previous" | "next";
  disabled: boolean;
  targetId?: string;
}): ReactNode {
  const rotation = direction === "previous" ? "rotate-90" : "-rotate-90";
  const desktopIcon = disabled ? paginationArrowDesktopDisabledIcon : paginationArrowDesktopIcon;
  const content = (
    <>
      <img src={paginationArrowIcon} alt="" aria-hidden="true" className={`size-4 ${rotation} bp1440:hidden`} />
      <span className="hidden size-6 place-items-center bp1440:grid">
        <img src={desktopIcon} alt="" aria-hidden="true" className={rotation} />
      </span>
    </>
  );
  if (disabled || !targetId) {
    return (
      <button type="button" aria-label={label} disabled className={PAGE_TURN_CLASS}>
        {content}
      </button>
    );
  }
  return (
    <label htmlFor={targetId} aria-label={label} className={PAGE_TURN_CLASS}>
      {content}
    </label>
  );
}
