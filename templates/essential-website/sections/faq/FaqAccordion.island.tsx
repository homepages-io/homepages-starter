"use client";

// The FAQ heading and its one-open accordion (lib/accordion-state.ts), revealed on view.
// An answer reveals word by word as its row opens; the resting row's answer waits for
// the section's own reveal. The fixed visit row closes the list, outside it, so its index
// is the list's length.

import { bindItems, type IslandEditor, type ItemBinding, Slot, type SlotBinding, type SlotBindingMap, useEditor } from "@homepages/concrete";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { AnimatedWords } from "@/components/AnimatedWords";
import { type RevealPhase, useRevealPhase } from "@/lib/reveal-phase";
import { FaqRow } from "./components/FaqRow";
import { getInitialOpenIndex, nextOpenIndex, openIndexFromSelection } from "./lib/accordion-state";
import type { Faq } from "./section";

export const editor = { live: true } satisfies IslandEditor;

/** The section's whole binding map: this island renders every one of its slots. */
type FaqBindings = SlotBindingMap<typeof Faq.schema>;
export type QuestionRow = FaqBindings["faq_items"] extends SlotBinding<infer Data> ? ItemBinding<Data> : never;
export type FaqRowBinding = QuestionRow | FaqBindings["visit_row"];

// The heading breaks after its second word from 1440 up.
const TITLE_BREAK_AFTER_WORD = 1;

export default function FaqAccordion({
  bindings,
}: {
  bindings: FaqBindings;
}): ReactNode {
  const rows = bindItems(bindings.faq_items);
  const rootRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion() === true;
  const phase = useRevealPhase(rootRef, reduceMotion);
  const [openIndex, setOpenIndex] = useState<number | null>(() => getInitialOpenIndex(rows.length + 1));
  const [hasUserToggled, setHasUserToggled] = useState(false);
  const { selection } = useEditor();

  useEffect(() => {
    if (selection?.kind !== "slot" || selection.slotId !== bindings.faq_items.id) return;
    const next = openIndexFromSelection({
      itemCount: rows.length,
      itemIndex: selection.itemIndex,
    });
    setOpenIndex(next);
  }, [bindings.faq_items.id, rows.length, selection]);

  const card = (row: FaqRowBinding, index: number): ReactNode => {
    const open = openIndex === index;
    // A closed answer is hidden; an opened one reveals at once, except the resting
    // row before the section itself has revealed.
    const answerPhase: RevealPhase = !open ? "hidden" : hasUserToggled || phase === "shown" ? "shown" : phase;
    const onToggle = (): void => {
      setHasUserToggled(true);
      setOpenIndex((current) => nextOpenIndex(current, index));
    };
    return (
      <FaqRow
        key={index}
        row={row}
        index={index}
        open={open}
        phase={phase}
        answerPhase={answerPhase}
        reduceMotion={reduceMotion}
        onToggle={onToggle}
      />
    );
  };

  return (
    <div
      ref={rootRef}
      className="flex w-full flex-col gap-6 lg:gap-8 bp1440:flex-row bp1440:items-start bp1440:justify-between bp1440:gap-0"
    >
      <div className="w-full bp1440:w-[42.3125rem] bp1440:shrink-0">
        <Slot.Text slot={bindings.section_title} as="h2" className="w-fit max-w-full text-title font-medium leading-[1.2] tracking-[-0.01em] lg:text-[2.5rem] lg:tracking-[-0.025rem] bp1440:text-[3.375rem] bp1440:tracking-[-0.03375rem]">
          <AnimatedWords
            value={bindings.section_title.value}
            breakAfterWordIndex={TITLE_BREAK_AFTER_WORD}
            phase={phase}
            reduceMotion={reduceMotion}
          />
        </Slot.Text>
      </div>
      <div className="flex w-full flex-col gap-2 lg:gap-3 bp1440:min-w-0 bp1440:flex-1 bp1440:py-3 bp1920:w-[47.0625rem] bp1920:flex-none">
        <Slot.List slot={bindings.faq_items} as="div" className="flex w-full flex-col gap-2 lg:gap-3">
          {rows.map((row) => card(row, row.index))}
        </Slot.List>
        {card(bindings.visit_row, rows.length)}
      </div>
    </div>
  );
}
