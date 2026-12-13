"use client";

// The team: one editorial card, or an embla carousel of cards from two members, each
// expanding to its bio on click (a drag is not a click). The layout by count is
// lib/carousel-state.ts; `data-cardinality` hands it to styles.css, whose expanded card
// must escape the carousel's clip.

import { bindItems, type IslandEditor, Slot, type SlotBindingMap, useEditor } from "@homepages/concrete";
import useEmblaCarousel from "embla-carousel-react";
import { useReducedMotion } from "motion/react";
import { type PointerEvent, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { AnimatedWords } from "@/components/AnimatedWords";
import { carouselWheelPlugin } from "@/lib/carousel-wheel-plugin";
import { type RevealPhase, useRevealPhase } from "@/lib/reveal-phase";
import { RealtorControls } from "./components/RealtorControls";
import { type CardActivation, TeamMemberCard } from "./components/TeamMemberCard";
import {
  cardinality,
  expandedIndexFromSelection,
  hasDesktopCarousel,
  isCardClick,
  isCarousel,
  nextExpandedIndex,
  realtorCarouselOptions,
  shouldShowRealtorControls,
} from "./lib/carousel-state";
import type { Realtor } from "./section";

export const editor = { live: true } satisfies IslandEditor;

/** The section's whole binding map: this island renders every one of its slots. */
type RealtorBindings = SlotBindingMap<typeof Realtor.schema>;

export default function RealtorCarousel({ bindings }: { bindings: RealtorBindings }): ReactNode {
  const rows = bindItems(bindings.team_members);
  const carousel = isCarousel(rows.length);
  const desktopCarousel = hasDesktopCarousel(rows.length);
  const rootRef = useRef<HTMLDivElement>(null);
  const pointerStart = useRef({ x: 0, y: 0 });
  const reduceMotion = useReducedMotion() === true;
  const phase = useRevealPhase(rootRef, reduceMotion);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [hasUserToggled, setHasUserToggled] = useState(false);
  const [scrollState, setScrollState] = useState({ previous: false, next: false, showControls: true });
  const { selection } = useEditor();
  const carouselOptions = useMemo(
    () =>
      realtorCarouselOptions({
        carousel,
        desktopCarousel,
        reduceMotion,
        showControls: scrollState.showControls,
      }),
    [carousel, desktopCarousel, reduceMotion, scrollState.showControls],
  );
  const [emblaRef, emblaApi] = useEmblaCarousel(carouselOptions, [carouselWheelPlugin()]);

  useEffect(() => {
    emblaApi?.reInit(carouselOptions);
  }, [carouselOptions, emblaApi, expandedIndex, rows.length]);

  useEffect(() => {
    if (!emblaApi) return undefined;
    const sync = (): void => {
      const previous = emblaApi.canScrollPrev();
      const next = emblaApi.canScrollNext();
      const showControls = shouldShowRealtorControls(window.innerWidth, previous || next);
      setScrollState((current) =>
        current.previous === previous && current.next === next && current.showControls === showControls
          ? current
          : { previous, next, showControls },
      );
    };
    sync();
    emblaApi.on("select", sync).on("reInit", sync);
    window.addEventListener("resize", sync);
    return () => {
      emblaApi.off("select", sync).off("reInit", sync);
      window.removeEventListener("resize", sync);
    };
  }, [emblaApi]);

  useEffect(() => {
    if (selection?.kind !== "slot" || selection.slotId !== bindings.team_members.id) return;
    const next = expandedIndexFromSelection({
      itemCount: rows.length,
      itemIndex: selection.itemIndex,
    });
    setExpandedIndex(next);
    if (next !== null) emblaApi?.scrollTo(next);
  }, [bindings.team_members.id, emblaApi, rows.length, selection]);

  // Named, not inline: a `"use client"` child's props must not be literal functions
  // (`concrete/islands/serializable-props`).
  function recordPointerStart(event: PointerEvent<HTMLElement>): void {
    pointerStart.current = { x: event.clientX, y: event.clientY };
  }

  function toggleCard(index: number, event: CardActivation): void {
    if (!carousel) return;
    if ("clientX" in event && !isCardClick(pointerStart.current, { x: event.clientX, y: event.clientY })) return;
    setHasUserToggled(true);
    setExpandedIndex((current) => nextExpandedIndex(current, index));
  }

  function scrollPrevious(): void {
    emblaApi?.scrollPrev();
  }

  function scrollNext(): void {
    emblaApi?.scrollNext();
  }

  return (
    <div ref={rootRef} data-cardinality={cardinality(rows.length)} className="realtor-layout relative w-full">
      <Slot.Text
        slot={bindings.section_title}
        as="h2"
        className="realtor-title w-fit text-title font-medium leading-[1.2] tracking-[-0.01em] lg:text-[2.5rem] bp1440:text-[3.375rem]"
      >
        <AnimatedWords value={bindings.section_title.value} phase={phase} reduceMotion={reduceMotion} />
      </Slot.Text>
      <div className="realtor-stage relative">
        <div ref={carousel ? emblaRef : undefined} className="realtor-viewport">
          <div className="realtor-team">
            <Slot.List slot={bindings.team_members} as="div" className="contents">
              {rows.map((row) => {
                const expanded = expandedIndex === row.index;
                // A collapsed card's copy is hidden; an expanded one's reveals at once,
                // except the solo card before the section itself has revealed.
                const copyPhase: RevealPhase =
                  carousel && !expanded ? "hidden" : hasUserToggled || phase === "shown" ? "shown" : phase;

                return (
                  <TeamMemberCard
                    key={row.index}
                    row={row}
                    carousel={carousel}
                    expanded={expanded}
                    phase={phase}
                    copyPhase={copyPhase}
                    reduceMotion={reduceMotion}
                    onPointerDown={recordPointerStart}
                    onActivate={toggleCard}
                  />
                );
              })}
            </Slot.List>
          </div>
        </div>
        {desktopCarousel && scrollState.showControls ? (
          <RealtorControls
            canScrollPrevious={scrollState.previous}
            canScrollNext={scrollState.next}
            onPrevious={scrollPrevious}
            onNext={scrollNext}
          />
        ) : null}
      </div>
    </div>
  );
}
