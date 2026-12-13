import type { ReactNode } from "react";

import { BODY, type PageId, plannedNumber } from "../lib/page";
import PageNumber from "./PageNumber.island";

type Props = {
  /** The page's id in template.ts, for its number. */
  page: PageId;
  /** The page's name on the ink bar: its own words, or a slot (a suite's name). */
  name: ReactNode;
  /** The bar's right-hand line: the property, as a hidden slot the section renders. */
  property: ReactNode;
  /** The foot's left-hand line: the brokerage, as a hidden slot the section renders. */
  brokerage: ReactNode;
  children: ReactNode;
};

// A content page's frame: an ink bar across the top, edge to edge, naming the
// page with the property at its right; the body; and one ruled foot line with the brokerage, the
// staging note and the page number. The bar and the foot run past the 1/2 in safe area: the piece
// is read on screen.
export function PageFrame({ page, name, property, brokerage, children }: Props) {
  return (
    <>
      <div className="on-ink absolute top-0 left-0 flex h-52 w-1056 items-center justify-between gap-24 bg-ink px-48">
        <div className="type-head shrink-0">{name}</div>
        <div className="type-label min-w-0 truncate">{property}</div>
      </div>

      <div className={BODY}>{children}</div>

      <div className="absolute top-780 left-0 flex h-36 w-1056 items-center justify-between gap-24 border-t border-line px-48">
        <div className="type-label min-w-0 truncate">{brokerage}</div>
        <p className="type-small text-mute">Some images may be virtually staged or rendered.</p>
        <PageNumber planned={plannedNumber(page)} className="type-label w-48 text-right tabular text-ink" />
      </div>
    </>
  );
}
