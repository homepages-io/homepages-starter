"use client";

import { useEffect, useLayoutEffect, useState, type RefObject } from "react";

/**
 * A section's reveal on view. `static` is the server frame and the settled state: a
 * section already near the viewport on load, or any section under reduced motion, never
 * animates. Only a section that starts below the fold is `hidden` until it scrolls in.
 */
export type RevealPhase = "static" | "hidden" | "shown";

function getInitialRevealPhase({
  reduceMotion,
  isNearViewport,
}: {
  reduceMotion: boolean;
  isNearViewport: boolean;
}): RevealPhase {
  if (reduceMotion || isNearViewport) return "static";
  return "hidden";
}

export function useRevealPhase(ref: RefObject<HTMLElement | null>, reduceMotion: boolean): RevealPhase {
  const [phase, setPhase] = useState<RevealPhase>("static");

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    setPhase(
      getInitialRevealPhase({
        reduceMotion,
        isNearViewport: node.getBoundingClientRect().top < window.innerHeight * 0.9,
      }),
    );
  }, [reduceMotion, ref]);

  useEffect(() => {
    const node = ref.current;
    if (!node || phase !== "hidden") return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setPhase("shown");
        observer.disconnect();
      },
      { rootMargin: "-10% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [phase, ref]);

  return phase;
}
