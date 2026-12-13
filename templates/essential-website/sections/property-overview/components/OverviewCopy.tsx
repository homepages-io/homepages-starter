"use client";

// Not the shared AnimatedWords: the two halves are one paragraph staggered by one line
// count, and each word reveals from a dim ink to its half's tone instead of from nothing.

import { Slot, type SlotBindingMap } from "@homepages/concrete";
import { motion } from "motion/react";
import { Fragment, type ReactNode, useLayoutEffect, useRef, useState } from "react";

import { getLineDelay, LINE_FADE_SECONDS } from "@/lib/motion-timeline";
import type { RevealPhase } from "@/lib/reveal-phase";
import type { PropertyOverview } from "../section";

/** The overview paragraph, revealed word by word; reports its rendered line count for the CTAs' delay. */
export function OverviewCopy({
  copy,
  phase,
  reduceMotion,
  onLineCountChange,
}: {
  copy: SlotBindingMap<typeof PropertyOverview.schema>["overview_copy"];
  phase: RevealPhase;
  reduceMotion: boolean;
  onLineCountChange: (lineCount: number) => void;
}): ReactNode {
  const darkerWords = copy.description_darker.value.trim().split(/\s+/).filter(Boolean);
  const lighterWords = copy.description_lighter.value.trim().split(/\s+/).filter(Boolean);
  const wordCount = darkerWords.length + lighterWords.length;
  const copyParts = [
    { slot: copy.description_darker, words: darkerWords, offset: 0, color: "text-ink" },
    { slot: copy.description_lighter, words: lighterWords, offset: darkerWords.length, color: "text-muted" },
  ];
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [lineIndexes, setLineIndexes] = useState<number[]>(() => Array(wordCount).fill(0));

  useLayoutEffect(() => {
    function measureLines(): void {
      const tops: number[] = [];
      const next = wordRefs.current.slice(0, wordCount).map((node) => {
        if (!node) return 0;
        const top = node.offsetTop;
        let lineIndex = tops.findIndex((knownTop) => Math.abs(knownTop - top) < 2);
        if (lineIndex === -1) {
          tops.push(top);
          lineIndex = tops.length - 1;
        }
        return lineIndex;
      });
      const nextLineCount = next.length === 0 ? 1 : Math.max(...next) + 1;

      setLineIndexes((current) =>
        current.length === next.length && current.every((value, index) => value === next[index])
          ? current
          : next,
      );
      onLineCountChange(nextLineCount);
    }

    measureLines();
    const observer = new ResizeObserver(measureLines);
    for (const node of wordRefs.current) {
      if (node) observer.observe(node);
    }
    return () => observer.disconnect();
  }, [wordCount, copy.description_darker.value, copy.description_lighter.value, onLineCountChange]);

  const revealed = phase !== "hidden";
  const animatingIn = phase === "shown" && !reduceMotion;
  const lineDelaySeconds = (lineIndex: number): number =>
    getLineDelay(lineIndexes[lineIndex] ?? 0);

  return (
    <Slot.Object
      slot={copy}
      as="p"
      hidden={!copy.description_darker.present && !copy.description_lighter.present}
      className="w-full text-[1.125rem] font-medium leading-[1.4] lg:text-subtitle bp1440:text-title"
    >
      {copyParts.map((part, partIndex) => (
        <Fragment key={partIndex}>
          <Slot.Text slot={part.slot} as="span" hidden={!part.slot.present}>
            {part.words.map((word, index) => (
              <Fragment key={`${word}-${index}`}>
                <motion.span
                  ref={(node) => {
                    wordRefs.current[part.offset + index] = node;
                  }}
                  className={`inline-block transition-colors ease-out ${revealed ? part.color : "text-ink/40"}`}
                  style={
                    animatingIn
                      ? {
                          transitionDuration: `${LINE_FADE_SECONDS}s`,
                          transitionDelay: `${lineDelaySeconds(part.offset + index)}s`,
                        }
                      : undefined
                  }
                  initial={false}
                  animate={{ y: revealed || reduceMotion ? 0 : 6 }}
                  transition={
                    animatingIn
                      ? {
                          duration: LINE_FADE_SECONDS,
                          delay: lineDelaySeconds(part.offset + index),
                          ease: "easeOut",
                        }
                      : { duration: 0 }
                  }
                >
                  {word}
                </motion.span>
                {index < part.words.length - 1 ? " " : null}
              </Fragment>
            ))}
          </Slot.Text>
          {partIndex === 0 && darkerWords.length > 0 && lighterWords.length > 0 ? " " : null}
        </Fragment>
      ))}
    </Slot.Object>
  );
}
