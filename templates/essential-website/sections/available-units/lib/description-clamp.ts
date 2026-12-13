export type ClampMeasure = {
  scrollHeight: number;
  clientHeight: number;
};

/** A line-clamped element overflows when its content is taller than its box. */
export function isTextClamped({ scrollHeight, clientHeight }: ClampMeasure): boolean {
  return scrollHeight > clientHeight + 1;
}

/** Whether the description needs its Read more toggle. Only a collapsed paragraph can be
 *  measured: once expanded it fits its content, so the last collapsed answer is kept and
 *  Read less stays available. */
export function nextDescriptionOverflow(previous: boolean, open: boolean, measure: ClampMeasure): boolean {
  return open ? previous : isTextClamped(measure);
}
