"use client";

// The trade area's map: the Stone map framed on the 5-mile ring, the 1, 3 and 5-mile
// rings around the property, each tagged with the people inside it, and every block group
// counted shaded by how many people live in a square mile of it (the Census Bureau's
// figures, ./lib/census.ts). The camera is set before the map is built and never moves.

import { type IslandEditor, type IslandServerFrame } from "@homepages/concrete";
import type { GeoJSONSourceSpecification, Map as MapboxMap } from "mapbox-gl";
import { type ReactElement, useEffect, useRef, useState } from "react";

import { usePrintHold } from "../../components/map/lib/capture";
import { sharedJson } from "../../components/map/lib/fetch";
import { boxOf, circleRing, type Coord, destination, M_PER_MILE } from "../../components/map/lib/geo";
import { createPrintMap, project, tokenColor, whenIdle, whenStyled } from "../../components/map/lib/print-map";
import { MapCredit, PropertyMark } from "../../components/map/Overlays";
import { count } from "../../components/map/Panel";
import { type BlockGroup, type Estimates, loadRings, OUTER_MI, RINGS_MI } from "./lib/census";

type Props = { center: Coord | null };

type Drawn = { home: { x: number; y: number }; tags: { miles: number; x: number; y: number; people: number | null }[]; shaded: boolean };

// People per square mile, the shading's steps, and each step's strength of ink.
const DENSITY_STEPS = [5_000, 10_000, 20_000, 40_000] as const;
const DENSITY_OPACITY = [0.05, 0.1, 0.15, 0.25, 0.35] as const;
// The legend draws the same steps as classes, so it stays in the template's palette.
const LEGEND = [
  { label: "0", swatch: "bg-ink/5" },
  { label: "5K", swatch: "bg-ink/10" },
  { label: "10K", swatch: "bg-ink/15" },
  { label: "20K", swatch: "bg-ink/25" },
  { label: "40K+", swatch: "bg-ink/35" },
] as const;

const M2_PER_SQ_MI = M_PER_MILE * M_PER_MILE;
const FIT_PADDING = 28;

type SourceData = NonNullable<GeoJSONSourceSpecification["data"]>;

type ShapeResponse = { type: "FeatureCollection"; features: { type: "Feature"; properties: { GEOID?: string }; geometry: unknown }[] };

/** The counted block groups' outlines, simplified for a city-wide view. */
function shapesAround(center: Coord): Promise<ShapeResponse> {
  const outer = OUTER_MI;
  return sharedJson<ShapeResponse>(
    "https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Tracts_Blocks/MapServer/1/query" +
      `?geometry=${center.lng.toFixed(6)},${center.lat.toFixed(6)}&geometryType=esriGeometryPoint&inSR=4326` +
      `&distance=${String(outer)}&units=esriSRUnit_StatuteMile&spatialRel=esriSpatialRelIntersects` +
      "&outFields=GEOID&returnGeometry=true&outSR=4326&maxAllowableOffset=0.0004&geometryPrecision=5&f=geojson",
  );
}

/** Each counted block group's shade step (0 the palest), by GEOID. */
function densitySteps(groups: readonly BlockGroup[], estimates: ReadonlyMap<string, Estimates>): Map<string, number> {
  const steps = new Map<string, number>();
  for (const g of groups) {
    const people = estimates.get(g.geoid)?.population;
    if (people == null || g.areaM2 <= 0) continue;
    const density = people / (g.areaM2 / M2_PER_SQ_MI);
    steps.set(g.geoid, DENSITY_STEPS.filter((s) => density >= s).length);
  }
  return steps;
}

export default function TradeMap({ center }: Props): ReactElement {
  const canvasRef = useRef<HTMLDivElement>(null);
  const release = usePrintHold();
  const [drawn, setDrawn] = useState<Drawn | null>(null);

  const identity = JSON.stringify(center);
  const centerRef = useRef(center);
  centerRef.current = center;

  useEffect(() => {
    const canvas = canvasRef.current;
    const at = centerRef.current;
    if (!canvas || !at) {
      setDrawn(null);
      release();
      return;
    }
    let disposed = false;
    let map: MapboxMap | null = null;

    void (async () => {
      const outer = circleRing(at, OUTER_MI * M_PER_MILE);
      const box = boxOf(outer);
      if (!box) return;
      const built = createPrintMap(canvas, { bounds: box, padding: FIT_PADDING, maxZoom: 14 });
      map = built;
      const [census, shapes] = await Promise.all([loadRings(at), shapesAround(at).catch(() => null)]);
      if (disposed) return;

      const home = project(built, at);
      const tags = RINGS_MI.map((miles, i) => ({
        miles,
        ...project(built, destination(at, miles * M_PER_MILE, 0)),
        people: census?.rings[i]?.population ?? null,
      }));
      const steps = census ? densitySteps(census.groups, census.estimates) : null;
      const shaded = Boolean(steps && shapes);
      setDrawn({ home, tags, shaded });

      await whenStyled(built);
      if (disposed) return;
      const ink = tokenColor(canvas, "ink");
      if (steps && shapes) {
        const features = shapes.features.flatMap((f) => {
          const step = f.properties.GEOID ? steps.get(f.properties.GEOID) : undefined;
          return step === undefined ? [] : [{ ...f, properties: { opacity: DENSITY_OPACITY[step] ?? 0 } }];
        });
        built.addSource("density", { type: "geojson", data: { type: "FeatureCollection", features } as SourceData });
        // Under the roads and the names, over the land and the water.
        const firstRoad = built.getStyle()?.layers.find((l) => "source-layer" in l && l["source-layer"] === "road")?.id;
        built.addLayer({ id: "density", type: "fill", source: "density", paint: { "fill-color": ink, "fill-opacity": ["get", "opacity"] } }, firstRoad);
      }
      for (const miles of RINGS_MI) {
        const id = `ring-${String(miles)}`;
        built.addSource(id, { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: circleRing(at, miles * M_PER_MILE) } } });
        built.addLayer({
          id,
          type: "line",
          source: id,
          paint: { "line-color": ink, "line-width": miles === 1 ? 2 : 1.5, ...(miles === 1 ? {} : { "line-dasharray": [3, 2] }) },
        });
      }

      await whenIdle(built);
      if (!disposed) release();
    })();

    return () => {
      disposed = true;
      try {
        map?.remove();
      } catch {
        /* already torn down */
      }
    };
  }, [identity, release]);

  return (
    <div className="absolute inset-0">
      <div className="absolute inset-0 overflow-hidden" ref={canvasRef} />
      {drawn ? (
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {drawn.tags.map((t) => (
            <p key={t.miles} className="absolute flex -translate-x-1/2 -translate-y-1/2 items-baseline gap-6 border border-ink bg-white px-6 py-2 whitespace-nowrap" style={{ left: t.x, top: t.y }}>
              <span className="type-label text-ink">{`${String(t.miles)} mi`}</span>
              {t.people === null ? null : <span className="type-small text-grey">{`${count(t.people)} people`}</span>}
            </p>
          ))}
          <PropertyMark x={drawn.home.x} y={drawn.home.y} name={null} />
          {drawn.shaded ? (
            <div className="absolute bottom-0 left-0 flex flex-col gap-4 bg-white px-8 py-6">
              <p className="type-label">People per square mile</p>
              <div className="flex gap-4">
                {LEGEND.map((l) => (
                  <div key={l.label} className="flex w-44 flex-col gap-2">
                    <span className={`h-8 w-44 border border-line ${l.swatch}`} />
                    <span className="type-label">{l.label}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
          <MapCredit />
        </div>
      ) : null}
    </div>
  );
}

// Live: the author moves the property and watches the rings follow.
export const editor = { live: true } satisfies IslandEditor;

// No server frame: keeps Mapbox GL JS out of the section's renderer bundle.
export const serverFrame = false satisfies IslandServerFrame<typeof editor>;
