"use client";

import { Slot } from "@homepages/concrete";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject, type TransitionEvent } from "react";

import { nextDescriptionOverflow } from "../lib/description-clamp";
import type { UnitRow } from "../UnitBrowser.island";

const CLAMP_LINES = 3;

type Phase = "idle" | "opening" | "closing";

/** A unit's description, clamped to three lines with Read more / Read less when it overflows. */
export function UnitDescription({ slot, id }: { slot: UnitRow["description"]; id: string }): ReactNode {
  const description = useDescriptionDisclosure();
  const [overflows, setOverflows] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const value = slot.value;

  useEffect(() => {
    const text = rootRef.current?.querySelector("p");
    if (!text) return;
    const measure = (): void => {
      setOverflows((previous) => nextDescriptionOverflow(previous, !description.clamped, text));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(text);
    return () => observer.disconnect();
  }, [description.clamped, value]);

  return (
    <div ref={rootRef} className="flex flex-col gap-2 lg:max-w-[39.375rem] lg:gap-3">
      <h4 className="text-base font-medium leading-[1.4] lg:text-[1.25rem]">
        Description
      </h4>
      <div
        ref={description.clipRef}
        style={{ height: description.clipHeight }}
        onTransitionEnd={description.onTransitionEnd}
        data-moving={description.moving ? "" : undefined}
        className="description-clip"
      >
        <Slot.Text
          slot={slot}
          as="p"
          id={id}
          className={`text-small leading-[1.4] text-ink ${description.clamped ? "line-clamp-3" : ""}`}
        />
      </div>
      {overflows ? (
        <button
          type="button"
          aria-expanded={description.open}
          aria-controls={id}
          onClick={description.toggle}
          className="w-fit cursor-pointer rounded-control text-small font-normal leading-[1.4] text-ink underline underline-offset-2 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-muted"
        >
          {description.open ? "Read less" : "Read more"}
        </button>
      ) : null}
    </div>
  );
}

/**
 * Read more / Read less as an accordion: the clip around the paragraph is pinned at
 * its current height, the clamp comes off so the full text lays out under it, and the
 * height then slides to the full text or back to three lines. The clamp (and its
 * ellipsis) returns only once the closing slide has finished. `moving` drives the
 * clip's edge fade (styles.css), so no line is sliced by a hard edge mid-slide.
 */
function useDescriptionDisclosure(): {
  clipRef: RefObject<HTMLDivElement | null>;
  open: boolean;
  clamped: boolean;
  clipHeight: number | undefined;
  moving: boolean;
  toggle: () => void;
  onTransitionEnd: (event: TransitionEvent<HTMLDivElement>) => void;
} {
  const clipRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [clamped, setClamped] = useState(true);
  const [clipHeight, setClipHeight] = useState<number | undefined>(undefined);
  const [phase, setPhase] = useState<Phase>("idle");

  function settle(nextClamped: boolean): void {
    setClamped(nextClamped);
    setClipHeight(undefined);
    setPhase("idle");
  }

  function toggle(): void {
    const clip = clipRef.current;
    const nextOpen = !open;
    setOpen(nextOpen);
    if (!clip || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      settle(!nextOpen);
      return;
    }
    setClipHeight(clip.offsetHeight);
    setClamped(false);
    setPhase(nextOpen ? "opening" : "closing");
  }

  useLayoutEffect(() => {
    if (phase === "idle") return undefined;
    const clip = clipRef.current;
    const text = clip?.firstElementChild;
    if (!clip || !(text instanceof HTMLElement)) return undefined;

    // Reading the pinned height commits it as the transition's starting point.
    const from = clip.offsetHeight;
    const to = phase === "opening"
      ? text.scrollHeight
      : parseFloat(getComputedStyle(text).lineHeight) * CLAMP_LINES;
    if (Math.abs(to - from) < 1) {
      settle(phase === "closing");
      return undefined;
    }
    const frame = requestAnimationFrame(() => setClipHeight(to));
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  function onTransitionEnd(event: TransitionEvent<HTMLDivElement>): void {
    if (event.target !== event.currentTarget || event.propertyName !== "height" || phase === "idle") return;
    settle(phase === "closing");
  }

  return { clipRef, open, clamped, clipHeight, moving: phase !== "idle", toggle, onTransitionEnd };
}
