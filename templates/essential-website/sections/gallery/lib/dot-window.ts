// The mobile pagination's dot strip: at most `DOT_WINDOW` dots show, the active one kept
// central until the window reaches an end of the list. A dot is 6px with an 8px gap.

export const DOT_WINDOW = 6;

const DOT_SIZE_REM = 0.375;
const DOT_GAP_REM = 0.5;
const DOT_PITCH_REM = DOT_SIZE_REM + DOT_GAP_REM;

/** The first dot the window shows. */
export function dotWindowStart(active: number, count: number, windowSize: number): number {
  const size = Math.min(Math.max(count, 0), windowSize);
  if (size <= 0 || count <= size) return 0;
  return Math.min(Math.max(active - Math.floor((size - 1) / 2), 0), count - size);
}

export function dotViewportWidthRem(visibleCount: number): number {
  if (visibleCount <= 0) return 0;
  return visibleCount * DOT_PITCH_REM - DOT_GAP_REM;
}

export function dotTrackOffsetRem(start: number): number {
  return Math.max(start, 0) * DOT_PITCH_REM;
}
