"use client";

// The map slide's Mapbox map, written for the one frame a capture takes: no controls, no
// motion, and its capture hold released only when the engine is idle on the fitted camera.
// It draws no markers: the pins are the section's markup, and this island moves each
// `data-map-lat`/`data-map-lng` element in the frame onto its coordinate (./lib/map-anchors.ts).

import { type IslandEditor, type IslandServerFrame, useCaptureReady } from "@homepages/concrete";
import mapboxgl from "mapbox-gl";
import { type ReactElement, useEffect, useRef } from "react";

import { anchorSignature, cameraBox, type Coord, parseAnchor } from "./lib/map-anchors";

// A public `pk.*` token, a source literal on purpose: it ships readable in the bundle
// anyway, and an env + `define` would blank the map outside the publish bundler. The
// boundary is the account's usage limit and billing alert. Rotating it is a code change
// and a republish.
const MAPBOX_TOKEN = "pk.eyJ1IjoidHJhdmlzZmFsayIsImEiOiJjbWp4MG9udmY1b3RsM2ZvYjBpZ295cW9pIn0.54CRi_vttEgxmxJBgE3euA";

// The custom Studio style: a pale street map with muted labels, as the design draws.
const MAPBOX_STYLE = "mapbox://styles/travisfalk/cmqnznx5t000301ql5wep00u4";

// Enough that a 62px pin at the edge of the set sits whole inside the frame.
const FIT_PADDING_PX = 96;
// A property with one very close place would otherwise frame to street level, where the
// pins overlap and no context reads. This is the zoom the design's own map sits at.
const MAX_ZOOM = 15;
// The camera with nothing beside the property to fit: its own block still shows.
const LONE_PROPERTY_ZOOM = 14;

type Anchor = { el: HTMLElement; at: Coord };

function readAnchors(frame: HTMLElement): Anchor[] {
  const out: Anchor[] = [];
  for (const el of Array.from(frame.querySelectorAll<HTMLElement>("[data-map-lat]"))) {
    const at = parseAnchor(el.getAttribute("data-map-lat"), el.getAttribute("data-map-lng"));
    if (at) out.push({ el, at });
  }
  return out;
}

export default function NeighborhoodMap({ center }: { center: Coord | null }): ReactElement {
  const canvasRef = useRef<HTMLDivElement>(null);
  const ready = useCaptureReady();

  // The render allocates `center` afresh every time, so the engine keys on its content.
  const centerKey = anchorSignature(center ? [center] : []);
  const centerRef = useRef(center);
  centerRef.current = center;

  useEffect(() => {
    const canvas = canvasRef.current;
    // Scopes every query to this slide's own frame.
    const frame = canvas?.closest<HTMLElement>("[data-neighborhood-map]");
    const currentCenter = centerRef.current;
    const start = currentCenter ?? (frame ? readAnchors(frame)[0]?.at : undefined);
    // Nothing to draw, or nowhere to draw it: the frame's flat surface is the frame.
    if (!canvas || !frame || !start) {
      ready();
      return;
    }

    let disposed = false;
    mapboxgl.accessToken = MAPBOX_TOKEN;
    // The engine starts on the fitted camera. Started anywhere else, the tiles fetched for
    // that first camera stay in the engine's label index when it moves, and whether any
    // arrived before the move decides where a few labels draw, a fraction of a pixel apart.
    const firstAnchors = readAnchors(frame);
    const firstBox = cameraBox(currentCenter, firstAnchors.map((anchor) => anchor.at));
    const map = new mapboxgl.Map({
      container: canvas,
      style: MAPBOX_STYLE,
      ...(firstBox
        ? { bounds: firstBox, fitBoundsOptions: { padding: FIT_PADDING_PX, maxZoom: MAX_ZOOM } }
        : { center: [start.lng, start.lat] as [number, number], zoom: LONE_PROPERTY_ZOOM }),
      interactive: false,
      // The section paints the credit instead, so it survives into the capture.
      attributionControl: false,
      // Labels pop in at full strength rather than fading, so the first idle frame is final.
      fadeDuration: 0,
      // The capture reads a WebGL canvas whose buffer the compositor may already have
      // discarded; keeping it is what makes the flattened pixels the ones drawn.
      preserveDrawingBuffer: true,
    });

    // The Studio style ships an empty sprite sheet, and Mapbox logs a warning for every
    // stock-layer icon it cannot find. Answering `styleimagemissing` synchronously with a
    // blank pixel settles the same pass, so nothing is logged; it masks nothing, since
    // this map draws no engine icons. Registered before the style loads, when the asks begin.
    map.on("styleimagemissing", ({ id }) => {
      if (disposed || map.hasImage(id)) return;
      map.addImage(id, new ImageData(1, 1));
    });

    // Projects every pin, and refits the camera when the pin set changed. A fit moves the
    // camera, and `move` re-projects; the key stops the second pass refitting.
    let framedKey: string | null = anchorSignature(firstAnchors.map((anchor) => anchor.at));
    function place(): void {
      if (disposed || !frame) return;
      const anchors = readAnchors(frame);
      for (const anchor of anchors) {
        const point = map.project([anchor.at.lng, anchor.at.lat]);
        anchor.el.style.left = `${point.x}px`;
        anchor.el.style.top = `${point.y}px`;
      }
      frame.dataset.placed = "true";
      const key = anchorSignature(anchors.map((anchor) => anchor.at));
      if (key === framedKey) return;
      framedKey = key;
      const box = cameraBox(currentCenter, anchors.map((anchor) => anchor.at));
      if (box) map.fitBounds(box, { padding: FIT_PADDING_PX, maxZoom: MAX_ZOOM, duration: 0 });
    }

    map.on("load", () => {
      if (disposed) return;
      place();
      // Idle on the fitted camera: every tile of the framed view is drawn and every pin placed.
      map.once("idle", ready);
    });
    map.on("move", place);

    // An edited place re-renders the pins without new props; watching the frame is how
    // the island learns of them, and the whole of the coupling.
    const observer = new MutationObserver(place);
    observer.observe(frame, { childList: true, subtree: true, attributeFilter: ["data-map-lat", "data-map-lng"] });

    return () => {
      disposed = true;
      observer.disconnect();
      try {
        map.remove();
      } catch {
        /* already torn down */
      }
    };
  }, [centerKey, ready]);

  // The flat surface until the engine draws. ./styles.css positions the engine's canvas.
  return <div className="neighborhood-canvas absolute inset-0" ref={canvasRef} />;
}

// Live in the editor canvas: an author edits the places and watches the pins move.
export const editor = { live: true } satisfies IslandEditor;

// The server frame would be an empty mount bought with the whole engine's parse cost;
// declaring it away keeps Mapbox out of the section's renderer bundle.
export const serverFrame = false satisfies IslandServerFrame<typeof editor>;
