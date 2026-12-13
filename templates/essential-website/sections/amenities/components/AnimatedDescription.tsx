"use client";

import { Slot } from "@homepages/concrete";
import type { ReactNode } from "react";

import { ReadMoreWords } from "@/components/ReadMoreWords";
import type { RevealPhase } from "@/lib/reveal-phase";
import type { AmenitiesBindings } from "../AmenitiesMotion.island";

// The introduction's designed length: past it the text folds behind a Read more, and the
// schema's cap (section.tsx) is the room beyond the fold.
const FOLD_AT = 220;

type AnimatedDescriptionProps = {
  bindings: AmenitiesBindings;
  phase: RevealPhase;
  reduceMotion: boolean;
  onLineCountChange: (lineCount: number) => void;
  className?: string;
};

/** The introduction, revealed line by line and folded past its designed length; the controls and cards after it time their reveal by its line count. */
export function AnimatedDescription({
  bindings,
  phase,
  reduceMotion,
  onLineCountChange,
  className = "",
}: AnimatedDescriptionProps): ReactNode {
  const description = bindings.introduction.description;
  return (
    <Slot.Text
      slot={description}
      as="p"
      hidden={!description.present}
      className={`w-fit max-w-full text-small font-normal leading-[1.4] text-ink [font-variation-settings:'GRAD'_0,'ROND'_0,'wdth'_100] [word-break:break-word] ${className}`.trim()}
    >
      <ReadMoreWords value={description.value} budget={FOLD_AT} phase={phase} reduceMotion={reduceMotion} onLineCountChange={onLineCountChange} />
    </Slot.Text>
  );
}
