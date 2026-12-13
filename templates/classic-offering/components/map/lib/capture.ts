"use client";

// The capture hold every map page's islands take: the PDF waits until the island has drawn
// its data, and never longer than the deadline, when it is captured with whatever has
// drawn by then (a block whose data never came is simply not there).

import { useCaptureReady } from "@homepages/concrete";
import { useCallback, useEffect } from "react";

/** Under the capture's own patience, with room for the frame after the release. */
export const CAPTURE_DEADLINE_MS = 19_000;

/**
 * Takes a capture hold at mount. `release()` lets the capture go once the next frame has
 * painted; the deadline releases it regardless.
 */
export function usePrintHold(): () => void {
  const ready = useCaptureReady();
  const release = useCallback(() => {
    // Two frames: the first commits the last state, the second has painted it.
    requestAnimationFrame(() => requestAnimationFrame(() => ready()));
  }, [ready]);
  useEffect(() => {
    const timer = window.setTimeout(ready, CAPTURE_DEADLINE_MS);
    return () => window.clearTimeout(timer);
  }, [ready]);
  return release;
}
