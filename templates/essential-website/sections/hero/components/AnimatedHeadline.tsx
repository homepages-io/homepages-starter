"use client";

import { Slot, type SlotBindingMap } from "@homepages/concrete";
import type { ReactNode } from "react";

import { AnimatedWords } from "@/components/AnimatedWords";
import type { RevealPhase } from "@/lib/reveal-phase";
import type { Hero } from "../section";

type Headline = SlotBindingMap<typeof Hero.schema>["headline"];

/** The headline, revealed line by line; its line count times the CTA after the last line. */
export function AnimatedHeadline({
  binding,
  phase,
  reduceMotion,
  onLineCountChange,
}: {
  binding: Headline;
  phase: RevealPhase;
  reduceMotion: boolean;
  onLineCountChange: (lineCount: number) => void;
}): ReactNode {
  return (
    <Slot.Text
      slot={binding}
      as="h1"
      className="w-fit max-w-full text-hero font-medium leading-[1.2] tracking-[-0.01em] lg:inline lg:text-[3.375rem] lg:leading-[1.06] lg:tracking-[-0.045rem] bp1440:text-[4.5rem] bp1440:leading-[1.06] bp1440:tracking-[-0.045rem]"
    >
      <AnimatedWords value={binding.value} phase={phase} reduceMotion={reduceMotion} onLineCountChange={onLineCountChange} />
    </Slot.Text>
  );
}
