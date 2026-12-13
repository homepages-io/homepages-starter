import type { CSSProperties } from "react";

import { getLineDelay, getLineExitDelay, LINE_FADE_SECONDS } from "@/lib/motion-timeline";

/** The viewer chrome's fade (scrims, counter, close, caption band), on or off by opacity. */
export const CHROME_FADE =
  "transition-opacity duration-[0.35s] ease-[cubic-bezier(0.25,0.1,0.25,1)] motion-reduce:opacity-100 motion-reduce:transition-none";

/**
 * One caption word's style for its rendered line: lines enter top first and leave bottom
 * first. `animate` false (a slide still moving in) snaps to the end state, so an arriving
 * caption never inherits a half-played transition.
 */
export function viewerLineStyle(
  shown: boolean,
  reduceMotion: boolean,
  lineIndex: number,
  lineCount = lineIndex + 1,
  animate = true,
): CSSProperties {
  if (reduceMotion || !animate) {
    return {
      opacity: shown ? 1 : 0,
      transform: reduceMotion ? "none" : shown ? "translateY(0)" : "translateY(0.375rem)",
      transition: "none",
    };
  }

  return {
    opacity: shown ? 1 : 0,
    transform: shown ? "translateY(0)" : "translateY(0.375rem)",
    transitionProperty: "opacity, transform",
    transitionDuration: `${LINE_FADE_SECONDS}s`,
    transitionTimingFunction: shown ? "ease-out" : "ease-in",
    transitionDelay: `${shown ? getLineDelay(lineIndex) : getLineExitDelay(lineIndex, lineCount)}s`,
  };
}
