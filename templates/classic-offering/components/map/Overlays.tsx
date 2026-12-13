"use client";

// The marks the map islands draw over the engine's canvas, as markup, so they print as
// vector type in the template's roles and colours. Each is placed at a point the island
// projected; nothing here moves once placed.

import type { ReactNode } from "react";

import type { PlacedTag, Rect } from "./lib/tags";

/** The property's mark: an ink square at the point, its name in an ink plate above it. */
export function PropertyMark({ x, y, name }: { x: number; y: number; name: string | null }): ReactNode {
  return (
    <>
      {name ? (
        <div className="on-ink absolute flex -translate-x-1/2 flex-col items-center" style={{ left: x, top: y - PIN_LABEL_RISE }}>
          <p className="type-head bg-ink px-8 py-4 whitespace-nowrap">{name}</p>
          <span className="h-16 w-1 bg-ink" />
        </div>
      ) : null}
      <span className="absolute size-14 -translate-x-1/2 -translate-y-1/2 border-2 border-white bg-ink" style={{ left: x, top: y }} />
    </>
  );
}

// The plate is 16px type on a 4px pad (27px) and a 16px leader: its top sits 43px above
// the point, centred on it.
const PIN_LABEL_RISE = 43;

/** The box the property's mark covers, for keeping tags off it. */
export function propertyMarkBox(x: number, y: number, name: string | null): Rect {
  const w = name ? Math.max(24, name.length * 9 + 16) : 24;
  return { x: x - w / 2, y: y - (name ? PIN_LABEL_RISE : 12), w, h: name ? PIN_LABEL_RISE + 12 : 24 };
}

/** A zone's tag, on its outline: "10 MIN WALK" and the figure inside it. */
export function ZoneTag({ x, y, label, value }: { x: number; y: number; label: string; value: string | null }): ReactNode {
  return (
    <p className="absolute flex -translate-x-1/2 -translate-y-1/2 items-baseline gap-6 border border-ink bg-white px-6 py-2 whitespace-nowrap" style={{ left: x, top: y }}>
      <span className="type-label text-ink">{label}</span>
      {value ? <span className="type-small text-grey">{value}</span> : null}
    </p>
  );
}

/** A place's name beside its dot. */
export function PlaceTag({ tag }: { tag: PlacedTag }): ReactNode {
  return (
    <p className="type-small absolute bg-white px-4 whitespace-nowrap text-grey" style={{ left: tag.box.x, top: tag.box.y, height: tag.box.h }}>
      {tag.text}
    </p>
  );
}

/** The credit Mapbox's terms ask for, painted since the engine's control is off. */
export function MapCredit(): ReactNode {
  return <p className="type-fine absolute right-0 bottom-0 bg-white px-6 py-2">© Mapbox © OpenStreetMap</p>;
}
