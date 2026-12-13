"use client";

import { Slot } from "@homepages/concrete";
import { type ReactNode, useLayoutEffect, useState } from "react";

import type { PhotoRow } from "../GalleryCarousel.island";
import { LineWords } from "./LineWords";

/**
 * A viewer photo's caption and description, revealed line by line as one block: the
 * description's lines count on from the caption's, so the stagger runs through both.
 */
export function ViewerCopy({ row, active, chrome, moving, reduceMotion }: {
  row: PhotoRow;
  active: boolean;
  chrome: boolean;
  moving: boolean;
  reduceMotion: boolean;
}): ReactNode {
  const [animate, setAnimate] = useState(false);
  const [captionLines, setCaptionLines] = useState(1);

  // Two frames after the slide lands, so the reset to the start state paints before the
  // transition runs; a moving slide snaps instead of animating.
  useLayoutEffect(() => {
    setAnimate(false);
    if (!active || moving || reduceMotion) return undefined;

    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setAnimate(true));
    });

    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [active, moving, reduceMotion]);

  const shown = active && chrome;
  const animateLines = active && !moving && animate;

  return (
    <>
      <Slot.Text
        slot={row.caption}
        as="p"
        className={`relative w-full min-w-0 max-w-full break-words text-subtitle font-medium leading-[1.3] text-background lg:text-[2rem] lg:leading-[1.2] lg:tracking-[-0.02rem] ${shown ? "pointer-events-auto" : ""}`}
      >
        <LineWords
          value={row.caption.value}
          shown={shown}
          animate={animateLines}
          reduceMotion={reduceMotion}
          onLineCount={setCaptionLines}
        />
      </Slot.Text>
      <Slot.Text
        slot={row.description}
        as="p"
        className={`relative w-full min-w-0 max-w-full break-words text-small leading-[1.4] text-background max-bp1440:lg:pb-6 max-bp1440:lg:text-small max-bp1440:lg:leading-[1.4] ${shown ? "pointer-events-auto" : ""}`}
      >
        <LineWords
          value={row.description.value}
          shown={shown}
          animate={animateLines}
          reduceMotion={reduceMotion}
          lineOffset={captionLines}
        />
      </Slot.Text>
    </>
  );
}
