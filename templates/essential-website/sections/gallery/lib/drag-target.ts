/** Fraction of a slide's width a drag must cover before it completes to the next snap. */
export const DRAG_THRESHOLD = 0.08;

/**
 * The snap a released drag lands on: one slide per slide width dragged, the first once
 * the drag covers `DRAG_THRESHOLD` of it. Wraps on a looping carousel, clamps otherwise.
 */
export function dragTarget(
  startIndex: number,
  distance: number,
  slideWidth: number,
  count: number,
  loop: boolean,
): number {
  if (count < 1 || slideWidth <= 0) return startIndex;
  const steps = Math.floor(Math.abs(distance) / slideWidth + (1 - DRAG_THRESHOLD));
  const target = startIndex - Math.sign(distance) * steps;
  return loop ? ((target % count) + count) % count : Math.max(0, Math.min(count - 1, target));
}
