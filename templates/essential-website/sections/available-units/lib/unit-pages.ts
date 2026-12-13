/** Fixed-size pages; no rows is one empty page, so the pager always has a page 1. */
export function chunkRows<T>(rows: readonly T[], size: number): T[][] {
  if (rows.length === 0) return [[]];
  const pages: T[][] = [];
  for (let index = 0; index < rows.length; index += size) {
    pages.push(rows.slice(index, index + size));
  }
  return pages;
}

/** The page holding the row with this index, else null (a row the filters drop sits on no page). */
export function pageOfUnit(pages: ReadonlyArray<ReadonlyArray<{ index: number }>>, index: number): number | null {
  const page = pages.findIndex((pageRows) => pageRows.some((row) => row.index === index));
  return page === -1 ? null : page;
}

/** One rule per page, so a checked radio shows its page before the island hydrates. */
export function unitPageVisibilityCss(pageCount: number): string {
  return Array.from({ length: pageCount }, (_, index) => (
    `[data-unit-pager]:not(:has([data-unit-page-tab="${index}"]:checked)) [data-unit-page="${index}"]{display:none}`
  )).join("");
}
