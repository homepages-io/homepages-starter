"use client";

// Not the shared AnimatedWords: the picker's subtitle continues the title's stagger one line
// on (`lineOffset`), and words fade out as they fade in, by CSS transition. Takes the headline
// slot or the picker's literal copy (`text`).

import { type SlotBindingMap, Slot, type ValueBinding } from "@homepages/concrete";
import { type CSSProperties, Fragment, type ReactNode, useLayoutEffect, useRef, useState } from "react";

import { getLineDelay, LINE_FADE_SECONDS } from "@/lib/motion-timeline";
import type { Tour3D } from "../section";

type Tour3DBindings = SlotBindingMap<typeof Tour3D.schema>;
type TextSlotBinding = ValueBinding<Tour3DBindings["headline"]["def"]>;
type LineRevealSource = { slot: TextSlotBinding; text?: never } | { text: string; slot?: never };

/** A text slot or literal line revealed word by word, each word staggered by the line it wraps onto. */
export function LineRevealText({
  slot,
  text,
  shown,
  reduceMotion,
  lineOffset = 0,
  className,
  titleId,
}: LineRevealSource & {
  shown: boolean;
  reduceMotion: boolean;
  lineOffset?: number;
  className: string;
  titleId?: string;
}): ReactNode {
  const value = slot ? slot.value : text;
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
      setLineIndexes((current) =>
        current.length === next.length && current.every((value, index) => value === next[index])
          ? current
          : next,
      );
    }

    measureLines();
    const observer = new ResizeObserver(measureLines);
    for (const node of wordRefs.current) {
      if (node) observer.observe(node);
    }
    return () => observer.disconnect();
  }, [words.length, value]);

  const revealed = words.map((word, index) => {
    const delay = getLineDelay(lineOffset + (lineIndexes[index] ?? 0));
    const style: CSSProperties = reduceMotion
      ? { opacity: shown ? 1 : 0 }
      : {
        opacity: shown ? 1 : 0,
        transform: shown ? "translateY(0)" : "translateY(0.375rem)",
        transitionProperty: "opacity, transform",
        transitionDuration: `${LINE_FADE_SECONDS}s`,
        transitionTimingFunction: "ease-out",
        transitionDelay: `${delay}s`,
      };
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
  });

  return slot ? (
    <Slot.Text slot={slot} as="p" id={titleId} className={className}>
      {revealed}
    </Slot.Text>
  ) : (
    <p id={titleId} className={className}>
      {revealed}
    </p>
  );
}
