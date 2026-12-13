"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

import { BUTTON_STAGGER_SECONDS, getButtonDelay, LINE_FADE_SECONDS } from "@/lib/motion-timeline";
import type { RevealPhase } from "@/lib/reveal-phase";

type AnimatedControlProps = {
  index: number;
  phase: RevealPhase;
  reduceMotion: boolean;
  /** Whether the introduction prints: the control then waits for its last line. */
  copyPresent: boolean;
  lineCount: number;
  children: ReactNode;
};

/** A control revealed after the introduction copy, staggered by its index. */
export function AnimatedControl({
  index,
  phase,
  reduceMotion,
  copyPresent,
  lineCount,
  children,
}: AnimatedControlProps): ReactNode {
  const shown = phase !== "hidden";
  const animatingIn = phase === "shown" && !reduceMotion;

  return (
    <motion.div
      initial={false}
      animate={{ opacity: shown ? 1 : 0, y: shown ? 0 : 8 }}
      transition={
        animatingIn
          ? {
              duration: LINE_FADE_SECONDS,
              delay: copyPresent ? getButtonDelay(index, lineCount) : index * BUTTON_STAGGER_SECONDS,
              ease: "easeOut",
            }
          : { duration: 0 }
      }
      className="max-lg:w-full lg:w-auto"
    >
      {children}
    </motion.div>
  );
}
