"use client";

// The location page's map: one of six (./lib/plans.ts), by the listing's type and its biggest
// location doubt. The camera is set from the data before the map is built, so the marks land in
// the first painted frame and never move. A map drawn far out carries a close-up of the block.

import { type IslandEditor, type IslandServerFrame } from "@homepages/concrete";
import type { Map as MapboxMap } from "mapbox-gl";
import { type ReactElement, useEffect, useRef, useState } from "react";

import { usePrintHold } from "../../components/map/lib/capture";
import type { Coord } from "../../components/map/lib/geo";
import { createPrintMap, project, tokenColor, whenIdle, whenStyled } from "../../components/map/lib/print-map";
import { type PlacedTag, placeTags, type Rect } from "../../components/map/lib/tags";
import { zoneTagSpots, type ZoneTagSpot } from "../../components/map/lib/zone-tags";
import { MapCredit, PlaceTag, PropertyMark, propertyMarkBox, ZoneTag } from "../../components/map/Overlays";
import { type Plan, planFor } from "./lib/plans";
import type { Spot } from "./lib/spots";
import type { MapKind, Type } from "./lib/types";

type Props = { type: Type; map: MapKind; center: Coord | null; name: string | null; spots: Spot[] };

type Drawn = { home: { x: number; y: number }; zoneTags: ZoneTagSpot[]; tags: PlacedTag[]; legend: Plan["legend"]; inset: { x: number; y: number } | null };

const INSET_ZOOM = 14.8;
// The close-up's box and its margin; the legend's, at the map's lower left; the credit's, at its
// lower right.
const INSET = { w: 208, h: 160 };
const INSET_GAP = 12;
const LEGEND = { w: 190, h: 110 };
const CREDIT = { w: 150, h: 18 };

const within = (p: { x: number; y: number }, r: Rect): boolean => p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h;

/** The corner the close-up covers least of: never the property or a place, then the fewest points. */
function insetCorner(frame: { w: number; h: number }, marks: readonly { x: number; y: number }[], points: readonly { x: number; y: number }[]): Rect {
  const right = frame.w - INSET.w - INSET_GAP;
  const low = frame.h - INSET.h - INSET_GAP;
  const corners = [
    { x: INSET_GAP, y: low },
    { x: right, y: low - CREDIT.h },
    { x: INSET_GAP, y: INSET_GAP },
    { x: right, y: INSET_GAP },
  ].map((c): Rect => ({ ...c, ...INSET }));
  const cost = (r: Rect) => {
    const wide = { x: r.x - 60, y: r.y - 40, w: r.w + 120, h: r.h + 80 };
    return marks.filter((m) => within(m, wide)).length * 100_000 + points.filter((m) => within(m, r)).length;
  };
  return corners.reduce((best, c) => (cost(c) < cost(best) ? c : best));
}

export default function LocationMap({ type, map: kind, center, name, spots }: Props): ReactElement {
  const canvasRef = useRef<HTMLDivElement>(null);
  const insetRef = useRef<HTMLDivElement>(null);
  const release = usePrintHold();
  const [drawn, setDrawn] = useState<Drawn | null>(null);

  const identity = JSON.stringify([type, kind, center, name, spots]);
  const propsRef = useRef({ type, kind, center, name, spots });
  propsRef.current = { type, kind, center, name, spots };

  useEffect(() => {
    const canvas = canvasRef.current;
    const now = propsRef.current;
    const at = now.center;
    if (!canvas || !at) {
      setDrawn(null);
      release();
      return;
    }
    let disposed = false;
    const maps: MapboxMap[] = [];

    void (async () => {
      const plan = await planFor({ type: now.type, map: now.kind, center: at, spots: now.spots });
      if (disposed) return;
      const built = createPrintMap(canvas, plan.camera);
      maps.push(built);
      const frame = { w: canvas.clientWidth, h: canvas.clientHeight };

      // The marks, projected once: the camera never moves. The zones are tagged before the
      // places are named, and a name keeps off every dot but its own.
      const home = project(built, at);
      const dots = plan.dots.map((d) => ({ ...project(built, d), r: d.r }));
      const dotBoxes = dots.map((d): Rect => ({ x: d.x - d.r, y: d.y - d.r, w: 2 * d.r, h: 2 * d.r }));
      const corners: Rect[] = [{ x: frame.w - CREDIT.w, y: frame.h - CREDIT.h, ...CREDIT }];
      const inset = plan.inset ? insetCorner(frame, [home, ...dots], plan.inset.map(([lng, lat]) => project(built, { lat, lng }))) : null;
      if (inset) corners.push(inset);
      if (plan.legend) corners.push({ x: 0, y: frame.h - LEGEND.h, ...LEGEND });
      const homeBox = propertyMarkBox(home.x, home.y, now.name);
      const zoneTags = zoneTagSpots(built, plan.zoneTags, frame, [homeBox, ...corners, ...dotBoxes]);
      const taken = [homeBox, ...corners, ...zoneTags.map((t) => t.box)];
      const tags = plan.places.flatMap((p): PlacedTag[] => {
        const { x, y } = project(built, p);
        const others = dotBoxes.filter((_, i) => dots[i]?.x !== x || dots[i]?.y !== y);
        const placed = placeTags([{ ...p, x, y }], frame, [...taken, ...others]);
        taken.push(...placed.map((t) => t.box));
        return placed;
      });
      setDrawn({ home, zoneTags, tags, legend: plan.legend, inset });

      await whenStyled(built);
      if (disposed) return;
      plan.paint(built, canvas);
      built.addSource("dots", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: plan.dots.map((d) => ({
            type: "Feature",
            properties: { color: tokenColor(canvas, d.tone), r: d.r, opacity: d.opacity ?? 1 },
            geometry: { type: "Point", coordinates: [d.lng, d.lat] },
          })),
        },
      });
      built.addLayer({
        id: "dots",
        type: "circle",
        source: "dots",
        paint: {
          "circle-color": ["get", "color"],
          "circle-opacity": ["get", "opacity"],
          "circle-radius": ["get", "r"],
          "circle-stroke-color": tokenColor(canvas, "white"),
          "circle-stroke-width": 1.25,
        },
      });

      const idle = [whenIdle(built)];
      if (inset && insetRef.current) {
        const closeUp = createPrintMap(insetRef.current, { center: [at.lng, at.lat], zoom: INSET_ZOOM });
        maps.push(closeUp);
        idle.push(whenStyled(closeUp).then(() => whenIdle(closeUp)));
      }
      await Promise.all(idle);
      if (!disposed) release();
    })();

    return () => {
      disposed = true;
      for (const m of maps) {
        try {
          m.remove();
        } catch {
          /* already torn down */
        }
      }
    };
  }, [identity, release]);

  return (
    <div className="absolute inset-0">
      <div className="absolute inset-0 overflow-hidden" ref={canvasRef} />
      <div
        className={`absolute h-160 w-208 overflow-hidden border-2 border-ink bg-stone ${drawn?.inset ? "" : "invisible"}`}
        style={{ left: drawn?.inset?.x ?? 0, top: drawn?.inset?.y ?? 0 }}
      >
        <div className="absolute inset-0" ref={insetRef} />
        {drawn?.inset ? <PropertyMark x={102} y={78} name={null} /> : null}
      </div>
      {drawn ? (
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {drawn.zoneTags.map((t) => (
            <ZoneTag key={t.key} x={t.x} y={t.y} label={t.label} value={t.value} />
          ))}
          {drawn.tags.map((t) => (
            <PlaceTag key={t.key} tag={t} />
          ))}
          <PropertyMark x={drawn.home.x} y={drawn.home.y} name={name} />
          {drawn.legend ? (
            <div className="absolute bottom-0 left-0 flex flex-col gap-4 bg-white px-8 py-6">
              <p className="type-label">{drawn.legend.head}</p>
              {drawn.legend.rows.map((r) => (
                <p key={r.label} className="type-small flex items-center gap-6">
                  <span className={`size-8 rounded-full ${r.swatch}`} />
                  {r.label}
                </p>
              ))}
            </div>
          ) : null}
          <MapCredit />
        </div>
      ) : null}
    </div>
  );
}

// Live: the author edits a place and watches the map follow.
export const editor = { live: true } satisfies IslandEditor;

// No server frame: keeps Mapbox GL JS out of the section's renderer bundle.
export const serverFrame = false satisfies IslandServerFrame<typeof editor>;
