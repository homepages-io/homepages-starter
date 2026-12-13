"use client";

// A Mapbox map built for the one frame a capture flattens: nothing to click, nothing still
// moving, labels at full strength in the first idle frame. Copied from block-listing's
// comps map and block-brochure's places map, with the Stone style.
//
// No `mapbox-gl/dist/mapbox-gl.css`: its motion, folded into the compiled CSS, fails
// `rendered-no-motion`. Nothing here needs it: the canvas sits in its container in normal
// flow, the markers are the islands' own markup, and the control container is hidden below.

import mapboxgl, { type LngLatBoundsLike, type Map as MapboxMap } from "mapbox-gl";

import { MAPBOX_STYLE, MAPBOX_TOKEN } from "./mapbox";

export type Camera = { bounds: LngLatBoundsLike; padding: number; maxZoom: number } | { center: [number, number]; zoom: number };

// Street and place names drawn in the canvas, in CSS px: 11px is 8.25pt on the page, the
// template's small-type minimum and then some. The style's own sizes run to 10px at the
// zooms these pages use, which prints at 7.5pt.
const ROAD_LABEL_PX = 11;
const PLACE_LABEL_MIN_PX = 11;

// The maps whose style is in. `isStyleLoaded()` also waits on every tile, so a map still
// loading its streets would answer false long after its style could take a layer.
const styled = new WeakSet<MapboxMap>();

/** A map that draws once and holds still, in `container`, framed by `camera`. */
export function createPrintMap(container: HTMLElement, camera: Camera): MapboxMap {
  mapboxgl.accessToken = MAPBOX_TOKEN;
  const map = new mapboxgl.Map({
    container,
    style: MAPBOX_STYLE,
    ...("bounds" in camera
      ? { bounds: camera.bounds, fitBoundsOptions: { padding: camera.padding, maxZoom: camera.maxZoom } }
      : { center: camera.center, zoom: camera.zoom }),
    // An affordance would print as a dead control; each page paints the credit.
    interactive: false,
    attributionControl: false,
    // Labels appear at full strength rather than fading up: the first idle frame is final.
    fadeDuration: 0,
    // The capture reads a WebGL canvas the compositor may otherwise have discarded.
    preserveDrawingBuffer: true,
  });

  // Built even with every control off; unstyled it would sit under the canvas.
  const controls = container.querySelector<HTMLElement>(".mapboxgl-control-container");
  if (controls) controls.style.display = "none";

  // The Studio style ships an empty sprite sheet; answering each missing icon with a blank
  // pixel settles the pass without a warning. This map draws no engine icons.
  map.on("styleimagemissing", ({ id }) => {
    if (!map.hasImage(id)) map.addImage(id, new ImageData(1, 1));
  });

  map.on("style.load", () => {
    styled.add(map);
    // Legible at print size. Chosen by source layer, never by layer id.
    for (const layer of map.getStyle()?.layers ?? []) {
      if (layer.type !== "symbol" || !("source-layer" in layer)) continue;
      if (layer["source-layer"] === "road") map.setLayoutProperty(layer.id, "text-size", ROAD_LABEL_PX);
      if (layer["source-layer"] === "place_label") {
        map.setLayoutProperty(layer.id, "text-size", atLeast(map.getLayoutProperty(layer.id, "text-size"), PLACE_LABEL_MIN_PX) as number);
      }
    }
  });
  return map;
}

/**
 * A text-size never under `min`. A zoom curve must stay the expression's top level, so the
 * floor goes on each of its stops' outputs rather than around it.
 */
function atLeast(size: unknown, min: number): unknown {
  if (typeof size === "number") return Math.max(size, min);
  if (!Array.isArray(size)) return min;
  const zoomCurve = (size[0] === "interpolate" && isZoom(size[2])) || (size[0] === "step" && isZoom(size[1]));
  if (!zoomCurve) return ["max", min, size];
  // interpolate: [op, type, input, z, out, z, out…]; step: [op, input, out, z, out…]
  const firstOut = size[0] === "interpolate" ? 4 : 2;
  return size.map((part: unknown, i: number) => (i >= firstOut && (i - firstOut) % 2 === 0 ? ["max", min, part] : part));
}

function isZoom(input: unknown): boolean {
  return Array.isArray(input) && input[0] === "zoom";
}

/**
 * Resolves once the map has drawn everything it was given: the next `idle`, after a frame
 * is asked for, so a map already at rest still answers once its new layers are drawn.
 */
export function whenIdle(map: MapboxMap): Promise<void> {
  return new Promise((resolve) => {
    map.once("idle", () => resolve());
    map.triggerRepaint();
  });
}

/** Resolves once the style is in, so sources and layers can be added. */
export function whenStyled(map: MapboxMap): Promise<void> {
  return new Promise((resolve) => {
    if (styled.has(map)) resolve();
    else map.once("style.load", () => resolve());
  });
}

/**
 * A colour token's value (`--color-ink`), read off the page, so the map paints in the
 * template's palette: Tailwind emits a token's variable wherever a class uses it.
 */
export function tokenColor(el: Element, name: string): string {
  return getComputedStyle(el).getPropertyValue(`--color-${name}`).trim();
}

/** A point projected into the map's box, in CSS px from its top left. */
export function project(map: MapboxMap, at: { lat: number; lng: number }): { x: number; y: number } {
  const p = map.project([at.lng, at.lat]);
  return { x: Math.round(p.x), y: Math.round(p.y) };
}
