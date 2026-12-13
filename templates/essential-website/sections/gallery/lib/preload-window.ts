const PRELOAD_AHEAD = 2;
const PRELOAD_BEHIND = 1;

/**
 * Whether `index` loads eagerly beside the `active` slide: the next `ahead` and the
 * previous `behind`, so a swipe lands on a loaded photo. Both carousels loop, so it wraps.
 */
export function isPreloadNeighbor(
  index: number,
  active: number,
  count: number,
  ahead: number = PRELOAD_AHEAD,
  behind: number = PRELOAD_BEHIND,
): boolean {
  if (count <= 0 || index === active) return false;
  const forward = (index - active + count) % count;
  const backward = (active - index + count) % count;
  return forward <= ahead || backward <= behind;
}
