"use client";

// The right panel's neighbourhood map: the light street map around the property, its mark
// at the address and a numbered marker on each place, numbered as the panel's rows are.
// Written for the one frame a capture flattens: nothing to click, nothing still moving.

import { type IslandEditor, type IslandServerFrame, useCaptureReady } from "@homepages/concrete";
import mapboxgl from "mapbox-gl";
import { type ReactElement, useEffect, useRef, useState } from "react";

import { HomeMark } from "./components/icons";

// No `mapbox-gl/dist/mapbox-gl.css`: its motion, folded into the compiled CSS, fails
// `rendered-no-motion`, so ./styles.css hand-writes the engine rules it needs.

// A `pk.*` token is public and ships in this bundle anyway; an env would only blank the map
// for an outside author. The guard is the Mapbox account's usage limit and billing alert.
const MAPBOX_TOKEN = "pk.eyJ1IjoidHJhdmlzZmFsayIsImEiOiJjbWp4MG9udmY1b3RsM2ZvYjBpZ295cW9pIn0.54CRi_vttEgxmxJBgE3euA";

// Stock, so no Studio account: with the label pass below, the design's pale ground, and its
// streets drawn in the design's grey rather than the style's white.
const MAPBOX_STYLE = "mapbox://styles/mapbox/light-v11";
const STREET_COLOR = "#C7C7C7";

// The closest the camera comes, and where it sits with no place to frame.
const MAX_ZOOM = 16;
const ALONE_ZOOM = 15;

// Clear space (CSS px) between the frame's edge and the outermost marker. The canvas runs
// into the bleed on the top and both sides, so those edges add the bleed (12.5 design px).
const FIT_GAP_PX = 28;
const BLEED_PX = 12;
const FIT_PADDING = { top: FIT_GAP_PX + BLEED_PX, right: FIT_GAP_PX + BLEED_PX, bottom: FIT_GAP_PX, left: FIT_GAP_PX + BLEED_PX };

export type Coord = { lat: number; lng: number };

/** One place's marker: where it is, and the number its row prints. */
export type MapPlace = Coord & { number: string };

export type MapFrame = {
  /** Where the property is, or null on a draft that never geocoded. */
  center: Coord | null;
  /** Every place the map can pin, in the rows' order. */
  places: MapPlace[];
};

type Placed = { x: number; y: number };

type Projection = { home: Placed; places: (MapPlace & Placed)[] };

/** The camera's bounds, as [[west, south], [east, north]]: every place and its mirror through
 *  the property, so the property sits at the centre, as the design draws it, with every place
 *  in the frame. */
function boundsOf(center: Coord, places: readonly Coord[]): [[number, number], [number, number]] {
  const lngs = places.flatMap((place) => [place.lng, 2 * center.lng - place.lng]);
  const lats = places.flatMap((place) => [place.lat, 2 * center.lat - place.lat]);
  return [
    [Math.min(...lngs), Math.min(...lats)],
    [Math.max(...lngs), Math.max(...lats)],
  ];
}

export default function PlacesMap({ frame }: { frame: MapFrame }): ReactElement {
  const canvasRef = useRef<HTMLDivElement>(null);
  const ready = useCaptureReady();
  const [projection, setProjection] = useState<Projection | null>(null);

  // Keyed on content: the frame is a new object every render.
  const identity = JSON.stringify(frame);
  const frameRef = useRef(frame);
  frameRef.current = frame;

  useEffect(() => {
    const canvas = canvasRef.current;
    const { center, places } = frameRef.current;
    // No geocode: the section's null state shows through; nothing to wait for.
    if (!canvas || !center) {
      setProjection(null);
      ready();
      return;
    }

    let disposed = false;
    mapboxgl.accessToken = MAPBOX_TOKEN;
    const map = new mapboxgl.Map({
      container: canvas,
      style: MAPBOX_STYLE,
      ...(places.length > 0
        ? { bounds: boundsOf(center, places), fitBoundsOptions: { padding: FIT_PADDING, maxZoom: MAX_ZOOM } }
        : { center: [center.lng, center.lat] as [number, number], zoom: ALONE_ZOOM }),
      // An affordance would print as a dead control; the attribution is the README's.
      interactive: false,
      attributionControl: false,
      // Labels appear at full strength rather than fading up: the first idle frame is final.
      fadeDuration: 0,
      // The capture reads a WebGL canvas the compositor may otherwise have discarded.
      preserveDrawingBuffer: true,
    });

    // The camera is fixed from construction, so the projection is final now: the markers
    // land in the first painted frame and never move.
    const project = (coord: Coord): Placed => {
      const point = map.project([coord.lng, coord.lat]);
      return { x: Math.round(point.x), y: Math.round(point.y) };
    };
    setProjection({ home: project(center), places: places.map((place) => ({ ...place, ...project(place) })) });

    map.on("load", () => {
      if (disposed) return;
      // The design's map is streets and water; hiding symbols also stops the late glyph and
      // sprite requests. Chosen by style-spec type and the Streets v8 `building` source
      // layer, never by layer ids, which are Mapbox's to rename.
      for (const layer of map.getStyle().layers) {
        const hide = layer.type === "symbol" || layer.type === "fill-extrusion" || ("source-layer" in layer && layer["source-layer"] === "building");
        if (hide) map.setLayoutProperty(layer.id, "visibility", "none");
        else if (layer.type === "line" && "source-layer" in layer && layer["source-layer"] === "road") map.setPaintProperty(layer.id, "line-color", STREET_COLOR);
      }
      // Idle after the label pass: the engine's word the captured frame is finished.
      map.once("idle", ready);
    });

    return () => {
      disposed = true;
      try {
        map.remove();
      } catch {
        /* already torn down */
      }
    };
  }, [identity, ready]);

  // The markers are this island's own markup over the engine's canvas, so they print as
  // vector type. Each is centred on its point: the box is placed at the point, then pulled
  // back by half its size.
  return (
    <div className="absolute inset-0">
      <div className="places-map__canvas absolute inset-0" ref={canvasRef} />
      {projection ? (
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {projection.places.map((place) => (
            <span
              key={place.number}
              className="absolute grid size-17 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-ink bg-white text-marker leading-none font-medium text-ink"
              style={{ left: place.x, top: place.y }}
            >
              {place.number}
            </span>
          ))}
          <span
            className="absolute grid size-34 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ink text-white"
            style={{ left: projection.home.x, top: projection.home.y }}
          >
            <HomeMark className="size-18" />
          </span>
        </div>
      ) : null}
    </div>
  );
}

// Live: the author edits the address or a place and watches the map follow.
export const editor = { live: true } satisfies IslandEditor;

// No server frame: keeps Mapbox GL JS out of the section's renderer bundle.
export const serverFrame = false satisfies IslandServerFrame<typeof editor>;
