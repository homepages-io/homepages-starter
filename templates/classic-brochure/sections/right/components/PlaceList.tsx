import { bindItems, Slot, type SlotBinding } from "@homepages/concrete";
import type { ReactNode } from "react";

import { MediaPlaceholder } from "@/components/MediaPlaceholder";
import { distanceFigure, distancePhrase, placeNumber } from "../lib/poi-rows";
import type { Right } from "../section";
import { MapGlyph } from "./icons";

type Props = {
  /** One list per kind, in the order the numbers run. */
  lists: readonly SlotBinding<typeof Right.schema.slots.cafes>[];
  /** Cards (three across) or rows (two columns of six, numbered down each). */
  asCards: boolean;
  /** How many places the case draws (`placeLimit`); the rest stay mounted, hidden. */
  shown: number;
  /** Places the rows; the cards sit in their parent's flow. */
  className: string;
};

// The places as the design prints them: a row is its number, its name and its distance; a
// card its distance set large over its name. The numbers are the map's markers', running
// across the lists; `contents` makes every list's rows cells of the one grid. The first list
// holds the null state, so an empty panel stays selectable.
export function PlaceList({ lists, asCards, shown, className }: Props): ReactNode {
  const bound = lists.map((list) => bindItems(list));
  const total = bound.flat().length;
  const gridClass = asCards ? "grid grid-cols-3 gap-10" : total > 0 ? `grid grid-flow-col grid-rows-6 gap-x-24 ${className}` : className;
  return (
    <div className={gridClass}>
      {lists.map((list, listIndex) => {
        const first = bound.slice(0, listIndex).flat().length;
        return (
          <Slot.List key={listIndex} slot={list} as="ol" className="contents">
            {bound[listIndex]?.map((place, rowIndex) => {
              const index = first + rowIndex;
              return asCards ? (
                <PlaceCard key={place.index} name={place.value.name} meters={place.value.distance_m} drawn={index < shown} />
              ) : (
                <li key={place.index} className={index < shown ? "flex min-w-0 items-start justify-between gap-8 border-t border-ink-rule py-10 text-row leading-row" : "hidden"}>
                  <span className="flex min-w-0 items-center gap-5">
                    <span className="w-20 shrink-0 tracking-caps text-ink-muted">{placeNumber(index)}</span>
                    <span className="truncate">{place.value.name}</span>
                  </span>
                  <span className="shrink-0 text-right text-ink-muted">{distancePhrase(place.value.distance_m)}</span>
                </li>
              );
            })}
            {listIndex === 0 && total === 0 ? (
              <MediaPlaceholder icon={<MapGlyph className="size-20" />} label="Nearby places coming soon" className={`concrete-image-frame h-134 rounded-tile text-ink-dim ${asCards ? "col-span-3" : ""}`} />
            ) : null}
          </Slot.List>
        );
      })}
    </div>
  );
}

// The design's card: 1 px rule, 11 inset; the figure and its unit share a baseline, and each
// line is trimmed to its cap height, as the design sets them. A longer name than the
// design's takes a second line rather than running out of the card.
function PlaceCard({ name, meters, drawn }: { name: string | null; meters: number | null | undefined; drawn: boolean }): ReactNode {
  const distance = distanceFigure(meters);
  return (
    <li className={drawn ? "flex min-w-0 flex-col gap-10 rounded-tile border border-ink-rule p-11" : "hidden"}>
      <p className="flex items-end gap-5">
        <span className="text-figure leading-figure [text-box:trim-both_cap_alphabetic]">{distance?.figure ?? ""}</span>
        <span className="text-row leading-row tracking-spec uppercase text-ink-dim [text-box:trim-both_cap_alphabetic]">{distance?.unit ?? ""}</span>
      </p>
      <span className="line-clamp-2 text-place leading-place tracking-place text-ink-dim [text-box:trim-both_cap_alphabetic]">{name}</span>
    </li>
  );
}
