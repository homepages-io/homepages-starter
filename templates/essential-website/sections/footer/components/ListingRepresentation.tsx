import { Slot, type SlotBindingMap } from "@homepages/concrete";
import type { ReactNode } from "react";

import { AnimatedSlotText } from "@/components/AnimatedSlotText";
import type { RevealPhase } from "@/lib/reveal-phase";
import type { Footer } from "../section";

type Representation = SlotBindingMap<typeof Footer.schema>["listing_representation"];

/** The listing agent (headshot, name, title) beside the brokerage logo. */
export function ListingRepresentation({ representation, phase, reduceMotion }: {
  representation: Representation;
  phase: RevealPhase;
  reduceMotion: boolean;
}): ReactNode {
  const hasAgent = representation.agent_headshot.present
    || representation.agent_name.present
    || representation.agent_title.present;

  return (
    <Slot.Object slot={representation} as="div" className="flex w-full flex-col gap-6 bp390:flex-row bp390:items-center bp390:justify-between lg:col-start-1 lg:row-start-3 lg:self-end bp1440:justify-start bp1440:gap-8">
      <div hidden={!hasAgent} className="flex items-center gap-3 bp1440:w-[15.625rem]">
        <div hidden={!representation.agent_headshot.present} className="size-11 shrink-0 overflow-hidden lg:size-12">
          <Slot.Image
            slot={representation.agent_headshot}
            alt=""
            fit="cover"
            sizes="2.75rem"
            className="size-full object-cover"
          />
        </div>
        <div className="flex min-w-0 flex-col items-start text-small leading-[1.4]">
          <AnimatedSlotText
            slot={representation.agent_name}
            as="span"
            phase={phase}
            reduceMotion={reduceMotion}
            className="text-surface"
          />
          <AnimatedSlotText
            slot={representation.agent_title}
            as="span"
            phase={phase}
            reduceMotion={reduceMotion}
            className="text-muted"
          />
        </div>
      </div>

      <Slot.Image
        slot={representation.brokerage_logo}
        hidden={!representation.brokerage_logo.present}
        fit="contain"
        sizes="12rem"
        className="h-6 !w-auto max-w-full self-start bp390:self-auto lg:h-7"
      />
    </Slot.Object>
  );
}
