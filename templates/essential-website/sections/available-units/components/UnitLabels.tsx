import type { ReactNode } from "react";

import { unitColumnClasses } from "./UnitSummary";

/**
 * Below lg, the sticky column heads over the collapsed cards' summaries (UnitSummary's
 * grid). Rendered before a page's first two cards; styles.css opens the one standing over
 * the first collapsed card and folds the other to nothing.
 */
export function UnitLabels({
  oneFloorLayout,
  pageIndex,
  overSecondCard,
}: {
  oneFloorLayout: boolean;
  pageIndex?: number;
  /** Stands before the page's second card rather than its first. */
  overSecondCard: boolean;
}): ReactNode {
  return (
    <div
      aria-hidden="true"
      data-unit-page={pageIndex}
      className={`${overSecondCard ? "unit-labels unit-labels--second" : "unit-labels"} sticky top-0 z-10 grid bg-surface lg:hidden`}
    >
      <div className="flex min-h-0 items-center justify-between overflow-hidden px-4 text-small leading-[1.4] text-ink/60 md:px-5">
        <div className={`${unitColumnClasses(oneFloorLayout)} min-w-0 flex-1`}>
          <span>Unit</span>
          <div className="grid grid-cols-[3.125rem_3.125rem_5rem] gap-4 max-bp390:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_max-content] max-bp390:gap-2 max-bp390:pr-px max-bp425:grid-cols-[3.125rem_3.125rem_max-content] bp425:grid-cols-[3.125rem_3.125rem_auto] max-lg:md:grid-cols-[6.25rem_6.25rem_auto] max-lg:md:gap-8">
            <ColumnHead className="max-md:w-[3.125rem] max-lg:md:w-25">Bed</ColumnHead>
            <ColumnHead className="max-md:w-[3.125rem] max-lg:md:w-25">Bath</ColumnHead>
            <ColumnHead className="max-bp425:w-20 bp425:w-auto">Price</ColumnHead>
          </div>
        </div>
        <span className="size-6 shrink-0" />
      </div>
    </div>
  );
}

function ColumnHead({ children, className }: { children: ReactNode; className: string }): ReactNode {
  return (
    <span className={`flex shrink-0 items-center gap-2 ${className}`}>
      <span className="grid size-6 shrink-0 place-items-center whitespace-nowrap text-center leading-none">
        {children}
      </span>
    </span>
  );
}
