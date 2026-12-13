"use client";

// One category's place rows: the accordion body under its button on desktop
// (`collapsible`), and the open list laid over the map under the mobile carousel.

import type { PoiValue } from "@homepages/concrete";
import { motion } from "motion/react";
import type { ReactNode } from "react";

import { LINE_FADE_SECONDS } from "@/lib/motion-timeline";
import type { NeighborhoodCategory } from "../lib/neighborhood-state";
import { formatDistance } from "../lib/poi-rows";

export type CategoryPlaceRow = { value: Pick<PoiValue, "id" | "name" | "distance_m"> };

export function CategoryPlaceList({
  rows,
  panelId,
  labelledBy,
  open,
  collapsible,
  reduceMotion,
  category,
  onSelect,
}: {
  rows: ReadonlyArray<CategoryPlaceRow>;
  panelId: string;
  labelledBy: string;
  open: boolean;
  collapsible: boolean;
  reduceMotion: boolean;
  category: NeighborhoodCategory;
  onSelect: (category: NeighborhoodCategory, poiId: string) => void;
}): ReactNode {
  const list = (
    <ul id={panelId} aria-hidden={!open}>
      {rows.map(({ value }, index) => (
        <li
          key={value.id ?? index}
          className="relative h-13 before:absolute before:inset-x-0 before:top-0 before:border-t before:border-divider first:before:hidden"
        >
          <button
            type="button"
            onClick={() => {
              // A place with no id has no pin to open.
              if (value.id !== null) onSelect(category, value.id);
            }}
            className="flex h-full w-full items-center justify-between gap-3 px-4 text-left text-small leading-[1.4] outline-none transition-colors hover:bg-divider focus-visible:bg-divider bp1440:px-5"
          >
            <span className="min-w-0 truncate">{value.name}</span>
            <span className="shrink-0">{formatDistance(value.distance_m)}</span>
          </button>
        </li>
      ))}
    </ul>
  );

  if (!collapsible) {
    // `data-neighborhood-dropdown` is how the map island measures the list it must frame below.
    return (
      <div role="region" aria-labelledby={labelledBy} data-neighborhood-dropdown="" className="bg-surface shadow-map-pin-mobile">
        {list}
      </div>
    );
  }

  return (
    <motion.div
      role="region"
      aria-labelledby={labelledBy}
      inert={!open}
      initial={false}
      animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
      transition={{ duration: reduceMotion ? 0 : LINE_FADE_SECONDS }}
      className={`overflow-hidden bg-surface ${open ? "pointer-events-auto" : "pointer-events-none"}`}
    >
      {list}
    </motion.div>
  );
}
