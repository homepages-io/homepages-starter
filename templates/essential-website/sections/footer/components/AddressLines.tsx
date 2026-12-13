import type { ReactNode } from "react";

import { AnimatedWords } from "@/components/AnimatedWords";
import type { RevealPhase } from "@/lib/reveal-phase";
import type { AddressLinePair } from "../lib/address-lines";

/** An address as two revealed lines, the street over "City, ST 00000", at every width. */
export function AddressLines({ lines, phase, reduceMotion }: {
  lines: AddressLinePair;
  phase: RevealPhase;
  reduceMotion: boolean;
}): ReactNode {
  const { street, locality } = lines;
  return (
    <>
      <AnimatedWords value={street} phase={phase} reduceMotion={reduceMotion} />
      {locality ? (
        <>
          <br aria-hidden="true" />
          <AnimatedWords value={locality} phase={phase} reduceMotion={reduceMotion} />
        </>
      ) : null}
    </>
  );
}
