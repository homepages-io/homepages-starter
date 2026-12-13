"use client";

// The whole section, revealed word by word when it scrolls into view: the title, the
// agent's quote and byline, and the three cards (a swipe carousel below `md`).

import type { IslandEditor, SlotBindingMap } from "@homepages/concrete";
import { Slot } from "@homepages/concrete";
import { useReducedMotion } from "motion/react";
import { useRef, type ReactNode } from "react";

import { AnimatedWords } from "@/components/AnimatedWords";
import { useNativeCarouselTrackpad } from "@/lib/carousel-trackpad";
import { useRevealPhase } from "@/lib/reveal-phase";
import { AnimatedSlotText } from "@/components/AnimatedSlotText";
import type { FavoritePlaces } from "./section";

export const editor = { live: false } satisfies IslandEditor;

/** The section's whole binding map — this island renders every one of its slots. */
type FavoritePlacesBindings = SlotBindingMap<typeof FavoritePlaces.schema>;

export default function FavoritePlacesMotion({ bindings }: { bindings: FavoritePlacesBindings }): ReactNode {
  const rootRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion() === true;
  const phase = useRevealPhase(rootRef, reduceMotion);
  const cards = [bindings.schools_card, bindings.transit_card, bindings.healthcare_card];
  const agent = bindings.agent_recommendation;
  const agentVisible = agent.agent_headshot.present || agent.agent_name.present || agent.agent_title.present;
  useNativeCarouselTrackpad(cardsRef, true);

  return (
    <div ref={rootRef} className="flex w-full flex-col gap-6 lg:gap-8 bp1440:gap-16">
      <div className="flex w-full flex-col items-start gap-3 lg:gap-4 bp1440:flex-row bp1440:justify-between bp1440:gap-0">
        <div className="w-full bp390:max-w-[80%] bp1440:max-w-[42.3125rem]">
          <Slot.Text slot={bindings.section_title} as="h2" className="w-fit max-w-full text-title font-medium leading-[1.2] tracking-[-0.0175rem] lg:text-[2.5rem] lg:tracking-[-0.025rem] bp1440:text-[3.375rem] bp1440:tracking-[-0.03375rem]">
            <AnimatedWords value={bindings.section_title.value} breakAfterWordIndex={2} phase={phase} reduceMotion={reduceMotion} />
          </Slot.Text>
        </div>
        <Slot.Object slot={agent} as="div" className="flex w-full flex-col items-start gap-3 lg:max-w-[34.875rem] bp1440:max-w-114.5! bp1920:max-w-123.25! bp1440:pt-3">
          <AnimatedSlotText
            slot={agent.agent_quote}
            as="p"
            phase={phase}
            reduceMotion={reduceMotion}
            quoted
            className="w-full text-small leading-[1.4] lg:text-base"
          />
          <div hidden={!agentVisible} className="flex items-center gap-3">
            <div hidden={!agent.agent_headshot.present} className="size-12 shrink-0 overflow-hidden">
              <Slot.Image slot={agent.agent_headshot} alt="" className="size-full object-cover" />
            </div>
            <div
              hidden={!agent.agent_name.present && !agent.agent_title.present}
              className="min-w-0 max-w-[7.875rem] text-small leading-[1.4]"
            >
              <AnimatedSlotText slot={agent.agent_name} as="span" phase={phase} reduceMotion={reduceMotion} className="block" />
              <AnimatedSlotText
                slot={agent.agent_title}
                as="span"
                phase={phase}
                reduceMotion={reduceMotion}
                className="block text-ink/40"
              />
            </div>
          </div>
        </Slot.Object>
      </div>

      <div ref={cardsRef} className="favorite-places-carousel flex w-full items-stretch gap-2 max-md:w-[calc(100%+1.5rem)] max-md:-mx-3 max-md:px-3 max-md:scroll-px-3 max-md:snap-x max-md:snap-mandatory max-md:overflow-x-auto max-md:overflow-y-hidden max-md:overscroll-x-contain max-md:pb-2 max-md:bp390:w-[calc(100%+2rem)] max-md:bp390:-mx-4 max-md:bp390:px-4 max-md:bp390:scroll-px-4 max-lg:md:h-[18.75rem] lg:min-h-[12.5rem] max-bp1440:lg:gap-3 bp1440:min-h-[15.625rem]">
        {cards.map((card, index) => (
          <Slot.Object
            key={index}
            slot={card}
            as="article"
            className="flex flex-col items-start justify-between gap-4 bg-blue p-4 max-md:aspect-square max-md:w-[calc(100%-2.375rem)] max-md:shrink-0 max-md:snap-start max-md:bp390:w-[18.75rem] md:min-w-0 md:flex-1 md:gap-3 md:p-5 lg:gap-0"
          >
            <div className="flex h-8 w-full items-center justify-between">
              <Slot.Text slot={card.title} as="p" className="text-small leading-[1.4]" />
              <Slot.Select slot={card.icon} as="span" className="size-6 shrink-0">
                <span aria-hidden="true" className={`listing-icon size-full listing-icon--${card.icon.value || "parking"}`} />
              </Slot.Select>
            </div>
            <div className="flex w-full flex-col items-start gap-1">
              <span
                aria-hidden="true"
                hidden={!card.summary.present}
                className="listing-icon listing-quote-icon h-7 w-5 shrink-0 text-blue-dark"
              />
              <Slot.Text slot={card.summary} as="p" className="w-full text-small leading-[1.4] bp1440:text-base" />
            </div>
          </Slot.Object>
        ))}
      </div>
    </div>
  );
}
