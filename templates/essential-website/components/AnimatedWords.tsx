"use client";

import { motion } from "motion/react";
import { Fragment, useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { getLineDelay, LINE_FADE_SECONDS } from "@/lib/motion-timeline";
import type { RevealPhase } from "@/lib/reveal-phase";

export type AnimatedWordsProps = {
  value: string;
  phase: RevealPhase;
  reduceMotion: boolean;
  /** A line break after this word, from the 1440 breakpoint up. */
  breakAfterWordIndex?: number;
  /** Keep the value's own line breaks (a bio typed in paragraphs). */
  multiline?: boolean;
  /** The rendered line count, on every re-wrap: what follows the text times its reveal by it. */
  onLineCountChange?: (lineCount: number) => void;
};

/**
 * Text revealed word by word, staggered per rendered line: each word is measured to the
 * line it wraps onto, so a line fades in together however the width wraps it.
 */
export function AnimatedWords({
  value,
  phase,
  reduceMotion,
  breakAfterWordIndex,
  multiline = false,
  onLineCountChange,
}: AnimatedWordsProps): ReactNode {
  const words = value.trim().split(/\s+/).filter(Boolean);
  const separators = multiline ? value.trim().match(/\s+/g) ?? [] : [];
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [lineIndexes, setLineIndexes] = useState<number[]>(() => words.map(() => 0));
  const shown = phase !== "hidden";
  const animatingIn = phase === "shown" && !reduceMotion;

  useLayoutEffect(() => {
    const measureLines = (): void => {
      const tops: number[] = [];
      const next = wordRefs.current.slice(0, words.length).map((node) => {
        if (!node) return 0;
        const top = node.offsetTop;
        let lineIndex = tops.findIndex((knownTop) => Math.abs(knownTop - top) < 2);
        if (lineIndex === -1) {
          tops.push(top);
          lineIndex = tops.length - 1;
        }
        return lineIndex;
      });
      setLineIndexes((current) =>
        current.length === next.length && current.every((line, index) => line === next[index])
          ? current
          : next,
      );
      onLineCountChange?.(next.length === 0 ? 1 : Math.max(...next) + 1);
    };

    measureLines();
    const observer = new ResizeObserver(measureLines);
    for (const node of wordRefs.current) {
      if (node) observer.observe(node);
    }
    return () => observer.disconnect();
  }, [value, words.length, onLineCountChange]);

  return (
    <>
      {words.map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          <motion.span
            ref={(node) => {
              wordRefs.current[index] = node;
            }}
            className="inline-block"
            initial={false}
            animate={{ opacity: shown ? 1 : 0, y: shown ? 0 : 6 }}
            transition={
              animatingIn
                ? { duration: LINE_FADE_SECONDS, delay: getLineDelay(lineIndexes[index] ?? 0), ease: "easeOut" }
                : { duration: 0 }
            }
          >
            {word}
          </motion.span>
          {index < words.length - 1
            ? separators[index]?.includes("\n")
              ? separators[index].split("\n").slice(1).map((_, line) => <br key={line} />)
              : <>{index === breakAfterWordIndex ? <br className="hidden bp1440:block" /> : null}{" "}</>
            : null}
        </Fragment>
      ))}
    </>
  );
}
