"use client";

import { Fragment, type ReactNode, useLayoutEffect, useRef, useState } from "react";

import { viewerLineStyle } from "../lib/viewer-motion";

/**
 * The viewer's caption words, each measured onto its rendered line and styled by
 * `viewerLineStyle`: a CSS transition that also plays the exit, which the shared
 * `@/components/AnimatedWords` (enter only, via motion) does not.
 */
export function LineWords({
  value,
  shown,
  animate,
  reduceMotion,
  lineOffset = 0,
  onLineCount,
}: {
  value: string;
  shown: boolean;
  animate: boolean;
  reduceMotion: boolean;
  /** Lines rendered before this text in the same reveal (the caption above a description). */
  lineOffset?: number;
  /** Receives this text's own line count whenever its wrapping changes. */
  onLineCount?: (lineCount: number) => void;
}): ReactNode {
  const words = value.trim().split(/\s+/).filter(Boolean);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [lineIndexes, setLineIndexes] = useState<number[]>(() => words.map(() => 0));

  useLayoutEffect(() => {
    function measureLines(): void {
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
      const nextLineCount = next.length === 0 ? 1 : Math.max(...next) + 1;

      setLineIndexes((current) =>
        current.length === next.length && current.every((line, index) => line === next[index]) ? current : next,
      );
      onLineCount?.(nextLineCount);
    }

    measureLines();
    const observer = new ResizeObserver(measureLines);
    for (const node of wordRefs.current) {
      if (node) observer.observe(node);
    }

    return () => observer.disconnect();
  }, [onLineCount, value, words.length]);

  const localLineCount = lineIndexes.length === 0 ? 1 : Math.max(...lineIndexes) + 1;
  const lineCount = lineOffset + localLineCount;

  return (
    <>
      {words.map((word, index) => {
        const lineIndex = lineOffset + (lineIndexes[index] ?? 0);
        const style = viewerLineStyle(shown, reduceMotion, lineIndex, lineCount, animate);

        return (
          <Fragment key={`${word}-${index}`}>
            <span
              ref={(node) => {
                wordRefs.current[index] = node;
              }}
              className="inline-block"
              style={style}
            >
              {word}
            </span>
            {index < words.length - 1 ? " " : null}
          </Fragment>
        );
      })}
    </>
  );
}
