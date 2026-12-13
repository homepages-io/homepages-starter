"use client";

// The numbered pins on a suite's floor plan: each at its percentage across and down the
// drawing. The drawing is fitted inside its frame, so the island measures the picture beside it
// and lays the pins over the box it is drawn in. The PDF waits for the picture.

import { type IslandEditor, useCaptureReady } from "@homepages/concrete";
import { type ReactElement, useEffect, useRef, useState } from "react";

type Props = { pins: { n: number; x: number; y: number }[] };
type Box = { left: number; top: number; w: number; h: number };

export const editor = { live: true } satisfies IslandEditor;

export default function PlanPins({ pins }: Props): ReactElement {
  const ready = useCaptureReady();
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<Box | null>(null);

  useEffect(() => {
    const frame = ref.current?.closest("[data-plan-frame]");
    const img = frame?.querySelector("img");
    const done = () => requestAnimationFrame(() => requestAnimationFrame(() => ready()));
    if (!frame || !img) {
      done();
      return;
    }
    const place = () => {
      const f = frame.getBoundingClientRect();
      const r = img.getBoundingClientRect();
      const scale = f.width / (frame as HTMLElement).offsetWidth || 1;
      const W = r.width / scale;
      const H = r.height / scale;
      if (!img.naturalWidth || !W) return;
      const s = Math.min(W / img.naturalWidth, H / img.naturalHeight);
      const w = img.naturalWidth * s;
      const h = img.naturalHeight * s;
      setBox({ left: (r.left - f.left) / scale + (W - w) / 2, top: (r.top - f.top) / scale + (H - h) / 2, w, h });
      done();
    };
    if (img.complete && img.naturalWidth) place();
    else img.addEventListener("load", place, { once: true });
    img.addEventListener("error", done, { once: true });
    const late = window.setTimeout(done, 8_000);
    return () => {
      img.removeEventListener("load", place);
      window.clearTimeout(late);
    };
  }, [ready, pins.length]);

  return (
    <div ref={ref} className="pointer-events-none absolute inset-0">
      {box
        ? pins.map((p) => (
            <span
              key={p.n}
              className="type-small absolute flex size-26 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-ink text-white ring-3 ring-white"
              style={{ left: box.left + (box.w * p.x) / 100, top: box.top + (box.h * p.y) / 100 }}
            >
              {p.n}
            </span>
          ))
        : null}
    </div>
  );
}
