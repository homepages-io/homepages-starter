"use client";

import { Slot } from "@homepages/concrete";
import type { ReactNode } from "react";

import { AnimatedWords } from "@/components/AnimatedWords";
import type { RevealPhase } from "@/lib/reveal-phase";
import type { AmenitiesBindings } from "../AmenitiesMotion.island";
import { AnimatedDescription } from "./AnimatedDescription";

// The heading breaks after its second word from 1440 up.
const TITLE_BREAK_AFTER_WORD = 1;

type AmenitiesIntroProps = {
  bindings: AmenitiesBindings;
  phase: RevealPhase;
  reduceMotion: boolean;
  onLineCountChange: (lineCount: number) => void;
  /** With highlight cards, the brochure control sits under the heading from 1440. */
  hasHighlights: boolean;
  buttons?: ReactNode;
};

/** The heading and introduction; beside highlight cards they stand side by side from 1440, the control below. */
export function AmenitiesIntro({
  bindings,
  phase,
  reduceMotion,
  onLineCountChange,
  hasHighlights,
  buttons,
}: AmenitiesIntroProps): ReactNode {
  if (!hasHighlights) {
    return (
      <Slot.Object slot={bindings.introduction} as="div" className="flex w-full flex-col gap-3 lg:max-w-[46.0625rem] bp1440:max-w-[31.1875rem]">
        <Slot.Text slot={bindings.introduction.section_title} as="h2" className="w-fit max-w-full text-title font-medium leading-[1.2] tracking-[-0.01em] lg:text-[2.5rem] lg:tracking-[-0.025rem] bp1440:text-[3.375rem] bp1440:tracking-[-0.03375rem]">
          <AnimatedWords
            value={bindings.introduction.section_title.value}
            breakAfterWordIndex={TITLE_BREAK_AFTER_WORD}
            phase={phase}
            reduceMotion={reduceMotion}
          />
        </Slot.Text>
        <AnimatedDescription
          bindings={bindings}
          phase={phase}
          reduceMotion={reduceMotion}
          onLineCountChange={onLineCountChange}
          className="max-lg:md:max-w-[45.5rem] max-bp1440:lg:max-w-[37.546875rem]"
        />
      </Slot.Object>
    );
  }

  return (
    <div className="flex w-full flex-col gap-6 lg:max-w-[46.0625rem] lg:gap-5 bp1440:grid bp1440:max-w-none bp1440:grid-cols-[31.1875rem_31.1875rem] bp1440:justify-between bp1440:gap-x-12 bp1440:gap-y-2">
      <Slot.Object slot={bindings.introduction} as="div" className="flex flex-col gap-3 bp1440:contents">
        <Slot.Text slot={bindings.introduction.section_title} as="h2" className="w-fit max-w-full text-title font-medium leading-[1.2] tracking-[-0.01em] lg:text-[2.5rem] lg:tracking-[-0.025rem] bp1440:col-start-1 bp1440:row-start-1 bp1440:text-[3.375rem] bp1440:tracking-[-0.03375rem]">
          <AnimatedWords
            value={bindings.introduction.section_title.value}
            breakAfterWordIndex={TITLE_BREAK_AFTER_WORD}
            phase={phase}
            reduceMotion={reduceMotion}
          />
        </Slot.Text>
        <AnimatedDescription
          bindings={bindings}
          phase={phase}
          reduceMotion={reduceMotion}
          onLineCountChange={onLineCountChange}
          className="max-lg:md:max-w-[45.5rem] max-bp1440:lg:max-w-[37.546875rem] bp1440:col-start-2 bp1440:row-start-1 bp1440:self-start"
        />
      </Slot.Object>
      {buttons ? (
        <div className="bp1440:col-start-1 bp1440:row-start-2">{buttons}</div>
      ) : null}
    </div>
  );
}
