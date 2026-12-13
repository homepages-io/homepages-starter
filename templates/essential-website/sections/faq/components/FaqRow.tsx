"use client";

import { Slot } from "@homepages/concrete";
import { type ReactNode } from "react";

import arrowIcon from "@/assets/arrow.svg";
import { AnimatedWords } from "@/components/AnimatedWords";
import type { RevealPhase } from "@/lib/reveal-phase";
import { cardClickToggles } from "../lib/accordion-state";
import type { FaqRowBinding, QuestionRow } from "../FaqAccordion.island";

/** One card of the accordion: a question row of the list, or the fixed visit row after it. */
export function FaqRow({ row, index, open, phase, answerPhase, reduceMotion, onToggle }: {
  row: FaqRowBinding;
  index: number;
  open: boolean;
  phase: RevealPhase;
  answerPhase: RevealPhase;
  reduceMotion: boolean;
  onToggle: () => void;
}): ReactNode {
  const panelId = `faq-panel-${index}`;
  const headerId = `faq-header-${index}`;
  // Slot.Text takes one def, and the two rows' defs differ only in their source.
  const question = row.question as QuestionRow["question"];
  const answer = row.answer as QuestionRow["answer"];

  return (
    <Slot.Object
      slot={row}
      as="div"
      // The whole card toggles, padding and answer included, as a pointer convenience
      // over the header button, which stays the one accessible control. No `role`
      // here: a button inside a button reads worse than a clickable container.
      onClick={(event) => {
        const target = event.target instanceof Element ? event.target : null;
        const insideControl = target !== null && target.closest("button, a") !== null;
        const hasSelection = (window.getSelection()?.toString() ?? "") !== "";
        if (!cardClickToggles({ insideControl, hasSelection })) return;
        onToggle();
      }}
      className={`group flex w-full cursor-pointer flex-col overflow-clip bg-background px-4 py-5 md:p-5 lg:px-6 lg:py-5 ${
        open ? "gap-3 lg:gap-2 bp1440:gap-3" : "gap-0"
      }`}
    >
      <h3 className="w-full">
        <button
          type="button"
          id={headerId}
          className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-control text-left focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-[-0.1875rem] focus-visible:outline-ink"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={(event) => {
            // The card would toggle again on this click.
            event.stopPropagation();
            onToggle();
          }}
        >
          <Slot.Text
            slot={question}
            as="span"
            className="min-w-0 text-base font-medium leading-[1.4] lg:text-lg bp1440:text-[1.25rem]"
          >
            {question.present ? (
              <AnimatedWords
                value={question.value}
                phase={phase}
                reduceMotion={reduceMotion}
              />
            ) : null}
          </Slot.Text>
          <span className="grid max-bp1440:size-6 shrink-0 place-items-center rounded-control bg-ink transition-colors duration-[0.28s] ease-out group-hover:bg-ink/80 motion-reduce:transition-none bp1440:size-8">
            <span className="grid max-bp1440:size-4 place-items-center bp1440:size-6">
              <img
                src={arrowIcon}
                alt=""
                aria-hidden="true"
                className={`max-bp1440:h-[0.3125rem] max-bp1440:w-2 object-contain brightness-0 invert transition-transform duration-[0.28s] ease-out motion-reduce:transition-none bp1440:h-2 bp1440:w-3 ${
                  open ? "rotate-180" : "rotate-0"
                }`}
              />
            </span>
          </span>
        </button>
      </h3>
      <div
        id={panelId}
        role="region"
        aria-labelledby={headerId}
        inert={!open}
        className={`grid ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"} transition-[grid-template-rows] duration-[0.28s] ease-out motion-reduce:transition-none`}
      >
        <div className="min-h-0 overflow-hidden">
          <Slot.Text
            slot={answer}
            as="p"
            hidden={!answer.present}
            className="w-fit max-w-full text-small leading-[1.4] bp390:max-w-[calc(100%-1.5rem)] md:max-w-full bp1440:max-w-[37.5625rem]"
          >
            {answer.present ? (
              <AnimatedWords
                value={answer.value}
                phase={answerPhase}
                reduceMotion={reduceMotion}
              />
            ) : null}
          </Slot.Text>
        </div>
      </div>
    </Slot.Object>
  );
}
