"use client";

import { type RefObject, useEffect, useLayoutEffect, useRef } from "react";

// A unit card's open and close, as an accordion: the body's height
// slides between 0 and its measured height, and the card's `data-motion-state` reads
// `opening` or `closing` while it moves, which styles.css times the summary on. The
// island owns `open`; this only holds a closing card open until its slide ends. Under
// reduced motion, and before the island hydrates, a card toggles at once.

export const CARD_MOTION_MS = 480;
export const CARD_MOTION_EASING = "cubic-bezier(0.25, 1, 0.5, 1)";

/** Slides `panel` (a direct child of the card's <details>) whenever `expanded` changes. */
export function useCardMotion(panelRef: RefObject<HTMLElement | null>, expanded: boolean): void {
  const shown = useRef(expanded);
  const animation = useRef<Animation | null>(null);
  // A moving card leaves its <details name> group, so the browser's one-open rule cannot
  // close the card opening beside it; it rejoins once settled.
  const groupName = useRef<string | null>(null);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    const details = panel?.parentElement;
    if (!panel || !(details instanceof HTMLDetailsElement) || shown.current === expanded) return;
    shown.current = expanded;
    const opening = expanded;

    const settle = (): void => {
      details.open = opening;
      if (groupName.current !== null) details.setAttribute("name", groupName.current);
      groupName.current = null;
      panel.style.removeProperty("overflow");
      delete details.dataset.motionState;
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      animation.current?.cancel();
      animation.current = null;
      settle();
      return;
    }

    const name = details.getAttribute("name");
    if (name !== null) {
      groupName.current = name;
      details.removeAttribute("name");
    }
    // The island has already set `open` to `expanded`; a closing card reopens before
    // paint, so its body is there to slide shut.
    details.open = true;
    // The rendered box, not `scrollHeight`, which rounds a fractional height to a whole
    // pixel and would snap on the return to `auto`. A slide in flight reads its own
    // current height, so a reversal turns around where it is.
    const from = animation.current || !opening ? panel.getBoundingClientRect().height : 0;
    animation.current?.cancel();
    const to = opening ? panel.getBoundingClientRect().height : 0;

    details.dataset.motionState = opening ? "opening" : "closing";
    panel.style.overflow = "hidden";
    const run = panel.animate([{ height: `${from}px` }, { height: `${to}px` }], {
      duration: CARD_MOTION_MS,
      easing: CARD_MOTION_EASING,
      fill: "both",
    });
    animation.current = run;
    run.onfinish = () => {
      if (animation.current !== run) return;
      animation.current = null;
      run.cancel();
      settle();
    };
  }, [expanded, panelRef]);

  useEffect(() => () => animation.current?.cancel(), []);
}
