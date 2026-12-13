"use client";

// The amenities band, revealed on view: the introduction, the highlight cards, the amenity
// list with its fold, and the brochure control (beside the heading when there are cards,
// after the list otherwise). The introduction's rendered line count times what follows it.

import { bindItems, type IslandEditor, type SlotBindingMap, useEditor } from "@homepages/concrete";
import { useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { useRevealPhase } from "@/lib/reveal-phase";
import { AmenitiesIntro } from "./components/AmenitiesIntro";
import { BrochureActions } from "./components/BrochureActions";
import { FeatureList, MOBILE_COLLAPSED_AMENITY_COUNT } from "./components/FeatureList";
import { HighlightCarousel } from "./components/HighlightCarousel";
import type { Amenities } from "./section";

export const editor = { live: true } satisfies IslandEditor;

/** The section's whole binding map: this island renders every one of its slots. */
export type AmenitiesBindings = SlotBindingMap<typeof Amenities.schema>;

export default function AmenitiesMotion({ bindings }: { bindings: AmenitiesBindings }): ReactNode {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion() === true;
  const phase = useRevealPhase(rootRef, reduceMotion);
  const { expanded, toggleExpanded } = useAmenitiesFold();
  const [copyLineCount, setCopyLineCount] = useState(1);

  const hasHighlights = bindItems(bindings.highlight_features).some((row) => row.photo.present);

  const brochureActions = (
    <BrochureActions
      bindings={bindings}
      phase={phase}
      reduceMotion={reduceMotion}
      copyPresent={bindings.introduction.description.present}
      lineCount={copyLineCount}
    />
  );

  return (
    <div ref={rootRef} className="flex w-full flex-col gap-8 lg:gap-10 bp1440:gap-12">
      <AmenitiesIntro
        bindings={bindings}
        phase={phase}
        reduceMotion={reduceMotion}
        hasHighlights={hasHighlights}
        onLineCountChange={setCopyLineCount}
        buttons={hasHighlights ? brochureActions : undefined}
      />

      <HighlightCarousel
        bindings={bindings}
        phase={phase}
        reduceMotion={reduceMotion}
        copyLineCount={copyLineCount}
        empty={!hasHighlights}
      />

      <FeatureList
        bindings={bindings}
        expanded={expanded}
        phase={phase}
        reduceMotion={reduceMotion}
        copyLineCount={copyLineCount}
        onToggleExpanded={toggleExpanded}
      />

      {!hasHighlights ? brochureActions : null}
    </div>
  );
}

/**
 * The amenity list's fold. Selecting a folded row in the editor opens it; closing it
 * restores the scroll position it was opened from, so the page does not jump to the
 * collapsed list's foot.
 */
function useAmenitiesFold(): { expanded: boolean; toggleExpanded: () => void } {
  const expandScrollYRef = useRef<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const { selection } = useEditor();

  useEffect(() => {
    if (selection?.kind !== "slot" || selection.slotId !== "amenities") return;
    if (selection.itemIndex === undefined || selection.itemIndex < MOBILE_COLLAPSED_AMENITY_COUNT) return;
    setExpanded(true);
  }, [selection]);

  useLayoutEffect(() => {
    if (expanded || expandScrollYRef.current === null) return;
    window.scrollTo(0, expandScrollYRef.current);
    expandScrollYRef.current = null;
  }, [expanded]);

  function toggleExpanded(): void {
    setExpanded((current) => {
      if (current) return false;
      expandScrollYRef.current = window.scrollY;
      return true;
    });
  }

  return { expanded, toggleExpanded };
}
