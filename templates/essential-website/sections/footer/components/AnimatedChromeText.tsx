import type { ReactNode } from "react";

import { AnimatedWords } from "@/components/AnimatedWords";
import type { RevealPhase } from "@/lib/reveal-phase";

/** A fixed label of the band, revealed with it. */
export function AnimatedChromeText({ value, as, phase, reduceMotion, className }: {
  value: string;
  as: "p" | "span";
  phase: RevealPhase;
  reduceMotion: boolean;
  className?: string;
}): ReactNode {
  const children = <AnimatedWords value={value} phase={phase} reduceMotion={reduceMotion} />;
  return as === "p" ? <p className={className}>{children}</p> : <span className={className}>{children}</span>;
}
