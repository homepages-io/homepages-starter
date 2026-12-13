"use client";

import type { IslandEditor } from "@homepages/concrete";
import { type ReactNode, useEffect, useRef } from "react";

import { framesLike, prints } from "./PageNumber.island";

// One template covers a lease, a sale and a multifamily offering, so a page that doesn't
// apply hides its one section (a `visibility` rule over the property's facts). Concrete
// still prints the page's frame, so a hidden page would come out as a blank sheet. In the
// PDF every page is a frame stacked in one document, a direct child of <body>; this removes
// the frames that hold no visible section before the capture, so the PDF has no blank
// pages. The cover places it (the cover always prints). Not live in the editor's canvas,
// where each page is drawn alone and a hidden page keeps its "Show" switch.
//
// A WORKAROUND: Concrete has no page-level visibility for a rendered template
// (for-travis.md, request 14).

export const editor = { live: false } satisfies IslandEditor;

export default function DropEmptyPages(): ReactNode {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let frame: Element | null = ref.current;
    while (frame && frame.parentElement !== document.body) frame = frame.parentElement;
    if (!frame) return;
    const frames = framesLike(frame);
    if (frames.length < 2) return;
    for (const f of frames) if (!prints(f)) f.remove();
  }, []);
  return <span ref={ref} hidden />;
}
