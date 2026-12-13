"use client";

import { type ReactNode, useState } from "react";

import { AnimatedWords, type AnimatedWordsProps } from "@/components/AnimatedWords";
import { splitTextForReadMore } from "@/lib/read-more";

/**
 * A reading text folded at the length its design was drawn for: past `budget` characters it
 * ends "… Read more" and opens in place, so a long text never outgrows the band. The toggle
 * is the paragraph's own, inside its slot element, and stops its click from reaching a card.
 */
export function ReadMoreWords({ value, budget, phase, ...words }: AnimatedWordsProps & { budget: number }): ReactNode {
  const [open, setOpen] = useState(false);
  const { preview, rest } = splitTextForReadMore(value, budget);
  if (!rest) return <AnimatedWords value={value} phase={phase} {...words} />;

  return (
    <>
      <AnimatedWords value={open ? value : preview} phase={phase} {...words} />
      {open ? " " : "… "}
      <button
        type="button"
        aria-expanded={open}
        onClick={(event) => {
          event.stopPropagation();
          setOpen((current) => !current);
        }}
        onPointerDown={(event) => event.stopPropagation()}
        className={`inline cursor-pointer whitespace-nowrap rounded-control underline underline-offset-2 transition-opacity duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-current ${phase === "hidden" ? "opacity-0" : "opacity-100"}`}
      >
        {open ? "Read less" : "Read more"}
      </button>
    </>
  );
}
