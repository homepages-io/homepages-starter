// Where the map's camera goes: the category fit, the open place's centring, and the pans
// that keep its card on the canvas. NeighborhoodMap.island.tsx measures; this decides.

import type { PoiValue } from "@homepages/concrete";

import { NEIGHBORHOOD_DESKTOP_BREAKPOINT } from "./neighborhood-state";

export const INITIAL_NEIGHBORHOOD_MAP_ZOOM = 14;

/** Closest a category fit may zoom while still keeping every pin in frame. */
export const MAX_NEIGHBORHOOD_FIT_ZOOM = 15;

/** How far the open place card keeps from every edge of the map canvas, in px. */
export const CARD_EDGE_INSET = 16;

export type NeighborhoodMapPadding = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

export type NeighborhoodMapView = {
  center: [number, number];
  zoom: number;
  bearing: number;
  pitch: number;
  padding: NeighborhoodMapPadding;
};

export type ActivePoiLayout = {
  cardWidth: number;
  gap: number;
  markerWidth: number;
  mapWidth: number;
  /** The desktop panel's right edge, measured from the map's left edge (0 when none covers it). */
  panelInset: number;
};

export type OverflowRect = {
  left: number;
  right: number;
  top: number;
  bottom: number;
};

/** The open card and its pin at a viewport width, in px: restates the island's card and
 *  pin classes (`w-56`/`bp1440:w-[14.625rem]`, the card's `left-[calc(100%+…)]` gap, the
 *  pin's `size-[3.75rem]`/`bp1440:size-[4.4375rem]`); change them together. */
export function activeCardGeometry(viewportWidth: number): Pick<ActivePoiLayout, "cardWidth" | "gap" | "markerWidth"> {
  const wide = viewportWidth >= 1440;
  return {
    cardWidth: wide ? 234 : 224,
    gap: wide ? 10 : viewportWidth >= 390 ? 13 : 9,
    markerWidth: wide ? 71 : 60,
  };
}

/** The pan that brings `card` back inside `map` less `inset`, as Mapbox's `panBy` offset.
 *  A card larger than the frame aligns to its top-left. */
export function getCardOverflowCorrection(card: OverflowRect, map: OverflowRect, inset: number): { x: number; y: number } {
  const minLeft = map.left + inset;
  const maxRight = map.right - inset;
  const minTop = map.top + inset;
  const maxBottom = map.bottom - inset;
  const cardWidth = card.right - card.left;
  const cardHeight = card.bottom - card.top;

  let x = 0;
  let y = 0;

  if (cardWidth >= maxRight - minLeft || card.left < minLeft) x = card.left - minLeft;
  else if (card.right > maxRight) x = card.right - maxRight;

  if (cardHeight >= maxBottom - minTop || card.top < minTop) y = card.top - minTop;
  else if (card.bottom > maxBottom) y = card.bottom - maxBottom;

  return { x, y };
}

type CameraOptions = {
  center: [number, number];
  zoom: number;
  offset: [number, number];
  padding: number;
  duration: number;
};

/** The open place's camera: its pin centred in the map the panel leaves uncovered,
 *  shifted left only as far as its side card needs room, and never padded vertically. */
export function getActivePoiCameraOptions(
  longitude: number,
  latitude: number,
  reduceMotion: boolean,
  layout: ActivePoiLayout,
): CameraOptions {
  const maximumPinX = layout.mapWidth - CARD_EDGE_INSET - layout.markerWidth / 2 - layout.gap - layout.cardWidth;
  const horizontalOffset = Math.min(layout.panelInset / 2, maximumPinX - layout.mapWidth / 2);

  return {
    center: [longitude, latitude],
    zoom: 16,
    offset: [horizontalOffset, 0],
    padding: 0,
    duration: reduceMotion ? 0 : 500,
  };
}

/** The first view, and a category with no places: the home at the starting zoom. */
export function getNeighborhoodMapResetOptions(longitude: number, latitude: number, reduceMotion: boolean): CameraOptions {
  return {
    center: [longitude, latitude],
    zoom: INITIAL_NEIGHBORHOOD_MAP_ZOOM,
    offset: [0, 0],
    padding: 0,
    duration: reduceMotion ? 0 : 500,
  };
}

/** Camera options that return the map to the view it had before a pin was selected. */
export function getActivePoiRestoreOptions(
  view: NeighborhoodMapView,
  reduceMotion: boolean,
): NeighborhoodMapView & { offset: [number, number]; duration: number } {
  return { ...view, offset: [0, 0], duration: reduceMotion ? 0 : 500 };
}

// Pins are drawn centred on their place and are 60–71px wide, so every value here
// is a pin's radius plus a visible gap. Each side is also capped to a share of the
// canvas: Mapbox refuses a fit whose padding leaves no room to frame.
const FIT_PAD_X = 160;
const FIT_PAD_TOP = 120;
const FIT_PAD_BOTTOM = 160;
const FIT_PAD_MOBILE = 88;
const PANEL_CLEARANCE = 80;
// What a fit always leaves to frame the pins in, however much an overlay covers.
const MIN_FIT_FRAME = 96;

/** The box holding every finite place and the home, or null when there is none. */
export function getNeighborhoodMapBounds(
  places: readonly Pick<PoiValue, "lng" | "lat">[],
  home: { lng: number; lat: number } | null,
): [[number, number], [number, number]] | null {
  const points: { lng: number; lat: number }[] = [];
  for (const { lng, lat } of places) {
    if (lng !== null && lat !== null && Number.isFinite(lng) && Number.isFinite(lat)) points.push({ lng, lat });
  }
  if (home && Number.isFinite(home.lng) && Number.isFinite(home.lat)) points.push(home);
  if (points.length === 0) return null;

  const longitudes = points.map(({ lng }) => lng);
  const latitudes = points.map(({ lat }) => lat);
  return [
    [Math.min(...longitudes), Math.min(...latitudes)],
    [Math.max(...longitudes), Math.max(...latitudes)],
  ];
}

/** The category fit's padding. `panelInset` is the desktop panel's right edge from the
 *  map's left edge; `overlayTop` how far the open mobile place list reaches into the map. */
export function getNeighborhoodMapFitPadding(
  viewportWidth: number,
  panelInset: number,
  map: { width: number; height: number },
  overlayTop = 0,
): NeighborhoodMapPadding {
  const x = (pad: number): number => Math.max(0, Math.min(pad, Math.floor(map.width / 4)));
  const top = (pad: number): number => Math.max(0, Math.min(pad, Math.floor(map.height / 5)));
  const bottom = (pad: number): number => Math.max(0, Math.min(pad, Math.floor(map.height / 4)));
  if (viewportWidth < NEIGHBORHOOD_DESKTOP_BREAKPOINT) {
    const end = bottom(FIT_PAD_MOBILE);
    // The open place list lies over the map's top: frame the pins below it.
    const start =
      overlayTop > 0
        ? Math.max(top(FIT_PAD_MOBILE), Math.min(overlayTop + FIT_PAD_MOBILE, map.height - end - MIN_FIT_FRAME))
        : top(FIT_PAD_MOBILE);
    return { top: start, right: x(FIT_PAD_MOBILE), bottom: end, left: x(FIT_PAD_MOBILE) };
  }
  return {
    top: top(FIT_PAD_TOP),
    right: x(FIT_PAD_X),
    bottom: bottom(FIT_PAD_BOTTOM),
    left: Math.max(x(FIT_PAD_X), panelInset + PANEL_CLEARANCE),
  };
}
