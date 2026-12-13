"use client";

import type { FieldBinding, SlotBinding, TextSlotDef } from "@homepages/concrete";
import { Slot } from "@homepages/concrete";
import type { ReactNode } from "react";

import { AnimatedWords } from "@/components/AnimatedWords";
import type { RevealPhase } from "@/lib/reveal-phase";

type TextBinding =
  | SlotBinding<TextSlotDef<"short" | "medium" | "long">>
  | FieldBinding<TextSlotDef<"short" | "medium" | "long">>;

/** A text slot revealed word by word, hidden while empty; `quoted` wraps it in curly
 *  quotes kept out of the slot's own text. */
export function AnimatedSlotText({
  slot,
  as,
  phase,
  reduceMotion,
  quoted = false,
  className,
}: {
  slot: TextBinding;
  as: "p" | "span";
  phase: RevealPhase;
  reduceMotion: boolean;
  quoted?: boolean;
  className?: string;
}): ReactNode {
  const children = (
    <>
      {slot.present && quoted ? <span aria-hidden="true">“</span> : null}
      {slot.present ? <AnimatedWords value={slot.value} phase={phase} reduceMotion={reduceMotion} /> : null}
      {slot.present && quoted ? <span aria-hidden="true">”</span> : null}
    </>
  );
  return as === "p" ? (
    <Slot.Text slot={slot} as="p" hidden={!slot.present} className={className}>
      {children}
    </Slot.Text>
  ) : (
    <Slot.Text slot={slot} as="span" hidden={!slot.present} className={className}>
      {children}
    </Slot.Text>
  );
}
