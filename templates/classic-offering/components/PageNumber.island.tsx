"use client";

import type { IslandEditor } from "@homepages/concrete";
import { type ReactNode, useEffect, useRef, useState } from "react";

// A page number that counts its own place in the printed memorandum. The server prints the
// number the page has in the full memorandum (every page on). In the PDF, Concrete stacks
// every page in one document, each frame a direct child of <body>; here the page finds its
// frame among the pages that print and prints its true number. Alone in the editor's canvas
// there is one page in the document, and the server's number stays. Counted for
// single pages rather than spreads.

export const editor = { live: false } satisfies IslandEditor;

type Props = { planned: number | null; className: string };

/**
 * Whether a frame prints: it holds a section that is not hidden. A page whose one section
 * hid itself (a lease's financial pages) is an empty frame, and DropEmptyPages removes it.
 */
export function prints(frame: Element): boolean {
  // `concrete-section` is the class the Section primitive renders on every section's root;
  // the editor's canvas marks a hidden one `data-hidden`, the PDF leaves it out entirely.
  return Array.from(frame.querySelectorAll(".concrete-section")).some((s) => s.closest('[data-hidden="true"]') === null);
}

/** The frames stacked in this document: every direct child of <body> of `frame`'s class. */
export function framesLike(frame: Element): Element[] {
  return Array.from(document.body.children).filter((c) => c.className === frame.className);
}

/** The pages that print in this document, and the one holding `el`; null when it's alone. */
export function stackOf(el: Element): { frames: Element[]; index: number } | null {
  let frame: Element | null = el;
  while (frame && frame.parentElement !== document.body) frame = frame.parentElement;
  if (!frame) return null;
  const frames = framesLike(frame).filter(prints);
  if (frames.length < 2) return null;
  return { frames, index: frames.indexOf(frame) };
}

export default function PageNumber({ planned, className }: Props): ReactNode {
  const ref = useRef<HTMLParagraphElement>(null);
  const [n, setN] = useState<number | null>(planned);
  useEffect(() => {
    const stack = ref.current ? stackOf(ref.current) : null;
    if (!stack) return;
    const { frames, index } = stack;
    setN(index < 1 || index >= frames.length - 1 ? null : index + 1);
  }, []);
  return (
    <p ref={ref} className={className}>
      {n === null ? "" : String(n).padStart(2, "0")}
    </p>
  );
}
