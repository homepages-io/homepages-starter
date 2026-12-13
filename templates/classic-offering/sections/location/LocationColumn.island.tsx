"use client";

// The location page's figures, over its talking points, and the source line at its foot
// (./lib/stats.ts). They are read live, while the memorandum is captured, so nothing here is in
// the server markup; a figure whose data never came is left out, and the capture never waits
// past the deadline (components/map/lib/capture.ts).

import { type IslandEditor, type IslandServerFrame } from "@homepages/concrete";
import { type ReactElement, useEffect, useRef, useState } from "react";

import { usePrintHold } from "../../components/map/lib/capture";
import type { Coord } from "../../components/map/lib/geo";
import { SourceLine } from "../../components/map/Panel";
import type { Spot } from "./lib/spots";
import { type Column, loadColumn, type Own } from "./lib/stats";
import type { MapKind, Type } from "./lib/types";

type Props = { type: Type; map: MapKind; center: Coord | null; street: string | null; boston: boolean; spots: Spot[]; own: (Own | null)[]; ownSource: string };

export default function LocationColumn(props: Props): ReactElement {
  const release = usePrintHold();
  const [column, setColumn] = useState<Column | null>(null);

  // Keyed on content: the props are new objects every render.
  const identity = JSON.stringify([props.type, props.map, props.center, props.street, props.boston, props.spots, props.own, props.ownSource]);
  const propsRef = useRef(props);
  propsRef.current = props;

  useEffect(() => {
    const now = propsRef.current;
    let live = true;
    if (!now.center) {
      setColumn(null);
      release();
      return;
    }
    void loadColumn({ ...now, center: now.center })
      .catch(() => null)
      .then((loaded) => {
        if (!live) return;
        setColumn(loaded);
        release();
      });
    return () => {
      live = false;
    };
  }, [identity, release]);

  if (!column || (column.stats.length === 0 && column.sources.length === 0)) return <div className="absolute inset-0" />;
  return (
    <div className="absolute inset-0 flex flex-col">
      {column.stats.length > 0 ? (
        <div className="flex border border-line">
          {column.stats.map((s, i) => (
            <div key={s.caption} className={`flex min-w-min flex-1 flex-col gap-4 p-10 ${i > 0 ? "border-l border-line" : ""}`}>
              <p className="type-figure tabular whitespace-nowrap">{s.figure}</p>
              <p className="type-small text-mute">{s.caption}</p>
            </div>
          ))}
        </div>
      ) : null}
      <SourceLine parts={column.sources} />
    </div>
  );
}

// Live: the author edits a place and watches the figures follow.
export const editor = { live: true } satisfies IslandEditor;

// No server frame: the column is data read in the browser, so the server has none to draw.
export const serverFrame = false satisfies IslandServerFrame<typeof editor>;
