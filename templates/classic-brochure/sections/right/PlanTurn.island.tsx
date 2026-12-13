"use client";

// Marks a floor plan's figure `data-plan-orientation` from the picture itself, so the
// stylesheet turns a plan that draws larger turned (./components/UnitPlans.tsx). The render
// stamps it where the plan's value carries its size; one that carries none (a file not yet
// measured) leaves only the loaded picture to say. The capture waits for the answer.

import { type IslandEditor, type IslandServerFrame, useCaptureReady } from "@homepages/concrete";
import { type ReactElement, useEffect, useRef } from "react";

import { planOrientation } from "./lib/plan-layout";

/** `boxRatio` is the plan box's height / width, the one the render stamped against. */
export default function PlanTurn({ src, boxRatio }: { src: string | null; boxRatio: number }): ReactElement {
  const markerRef = useRef<HTMLSpanElement>(null);
  const ready = useCaptureReady();

  useEffect(() => {
    const figure = markerRef.current?.closest("figure");
    if (!figure || !src) {
      ready();
      return;
    }
    // A probe of its own: the figure's `<img>` is lazy, and may not load before a capture.
    let disposed = false;
    const probe = new Image();
    probe.src = src;
    probe
      .decode()
      .then(() => {
        if (disposed || probe.naturalWidth === 0) return;
        const orientation = planOrientation(probe.naturalHeight / probe.naturalWidth, boxRatio);
        if (orientation) figure.dataset.planOrientation = orientation;
      })
      .catch(() => {
        /* an unreadable picture keeps whatever the render stamped */
      })
      .finally(ready);
    return () => {
      disposed = true;
    };
  }, [src, boxRatio, ready]);

  return <span ref={markerRef} hidden />;
}

// Live: a plan swapped in the editor is measured again.
export const editor = { live: true } satisfies IslandEditor;

// No server frame: the render's own stamp is the first frame.
export const serverFrame = false satisfies IslandServerFrame<typeof editor>;
