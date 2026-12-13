// The basemap's look over Mapbox Streets: the design's sampled palette painted onto the
// live style's layers, and the labels it leaves out. Type-only on mapbox-gl, so the engine
// stays in the map island's chunk.

import type mapboxgl from "mapbox-gl";

/** Mapbox paints from literal colours, not CSS tokens: `label` is `--color-ink`; the
 *  rest are the design's basemap samples, which no other surface spends. */
export const MAP_PALETTE = {
  land: "#F3F1EF",
  water: "#CEDAF2",
  roadOutline: "#DDD8D1",
  building: "#E8E4E0",
  greenspace: "#A9D99A",
  waterRoute: "#C0CCEB",
  label: "#231F1F",
} as const;

const GREEN_LANDUSE_CLASSES = ["wood", "scrub", "agriculture", "park", "grass", "cemetery", "pitch"];

const LANDUSE_COLOR: mapboxgl.ExpressionSpecification = [
  "match",
  ["get", "class"],
  GREEN_LANDUSE_CLASSES,
  MAP_PALETTE.greenspace,
  MAP_PALETTE.building,
];

const LANDCOVER_COLOR: mapboxgl.ExpressionSpecification = [
  "match",
  ["get", "class"],
  "snow",
  MAP_PALETTE.land,
  MAP_PALETTE.greenspace,
];

const FIXED_PAINT_OVERRIDES: Record<string, Record<string, string | mapboxgl.ExpressionSpecification>> = {
  land: { "background-color": MAP_PALETTE.land },
  "land-structure-polygon": { "fill-color": MAP_PALETTE.land },
  "land-structure-line": { "line-color": MAP_PALETTE.land },
  landcover: { "fill-color": LANDCOVER_COLOR },
  "national-park": { "fill-color": MAP_PALETTE.greenspace },
  landuse: { "fill-color": LANDUSE_COLOR },
  "pitch-outline": { "line-color": MAP_PALETTE.greenspace },
  water: { "fill-color": MAP_PALETTE.water },
  "water-shadow": { "fill-color": MAP_PALETTE.water },
  "water-depth": { "fill-color": MAP_PALETTE.water },
  waterway: { "line-color": MAP_PALETTE.water },
  "waterway-shadow": { "line-color": MAP_PALETTE.water },
  ferry: { "line-color": MAP_PALETTE.waterRoute },
  "ferry-auto": { "line-color": MAP_PALETTE.waterRoute },
  building: {
    "fill-color": MAP_PALETTE.building,
    "fill-outline-color": MAP_PALETTE.roadOutline,
  },
  "building-underground": { "fill-color": MAP_PALETTE.building },
  "road-pedestrian-polygon-fill": { "fill-color": MAP_PALETTE.land },
  "road-polygon": {
    "fill-color": MAP_PALETTE.land,
    "fill-outline-color": MAP_PALETTE.roadOutline,
  },
  "turning-feature-outline": {
    "circle-color": MAP_PALETTE.land,
    "circle-stroke-color": MAP_PALETTE.roadOutline,
  },
  "turning-feature": { "circle-color": MAP_PALETTE.land },
  "admin-1-boundary-bg": { "line-color": MAP_PALETTE.land },
  "admin-0-boundary-bg": { "line-color": MAP_PALETTE.land },
  "admin-1-boundary": { "line-color": MAP_PALETTE.roadOutline },
  "admin-0-boundary": { "line-color": MAP_PALETTE.roadOutline },
  "admin-0-boundary-disputed": { "line-color": MAP_PALETTE.roadOutline },
};

const PRESERVE_COLORED_SHIELDS = new Set(["road-number-shield", "road-exit-shield"]);

const HIDDEN_LABEL_PREFIXES = [
  "poi-label",
  "transit-label",
  "airport-label",
  "road-number-shield",
  "road-exit-shield",
  "housenum-label",
  "building-number",
] as const;

const MAJOR_ROAD_LABEL_FILTER: mapboxgl.FilterSpecification = [
  "match",
  ["get", "class"],
  ["motorway", "trunk", "primary", "secondary"],
  true,
  false,
];

function setPaintProperty(
  map: mapboxgl.Map,
  layerId: string,
  property: string,
  value: string | mapboxgl.ExpressionSpecification,
): void {
  map.setPaintProperty(
    layerId,
    property as keyof mapboxgl.PaintSpecification,
    value as mapboxgl.PaintSpecification[keyof mapboxgl.PaintSpecification],
  );
}

/** A label family the design leaves off the map: the prefix itself or a `prefix-…` variant. */
export function shouldHideLayer(layerId: string): boolean {
  return HIDDEN_LABEL_PREFIXES.some((prefix) => layerId === prefix || layerId.startsWith(`${prefix}-`));
}

/** A road-name layer, which keeps only major roads' names. */
export function isRoadLabelLayer(layerId: string): boolean {
  return layerId === "road-label" || layerId.startsWith("road-label-");
}

/** A road, bridge or tunnel line's colour: its casing takes the outline, its fill the land.
 *  Rail and aerialway lines keep Streets' own. */
export function roadLineColor(layerId: string): string | null {
  if (!/^(road|bridge|tunnel)-/.test(layerId) || /(rail|aerialway)/.test(layerId)) return null;
  return /-(case|bg)$/.test(layerId) ? MAP_PALETTE.roadOutline : MAP_PALETTE.land;
}

export function simplifyMap(map: mapboxgl.Map): void {
  for (const layer of map.getStyle()?.layers ?? []) {
    if (shouldHideLayer(layer.id)) map.setLayoutProperty(layer.id, "visibility", "none");
    if (isRoadLabelLayer(layer.id)) map.setFilter(layer.id, MAJOR_ROAD_LABEL_FILTER);
  }
}

export function applyMapPalette(map: mapboxgl.Map): void {
  const layers = map.getStyle()?.layers ?? [];
  const layerIds = new Set(layers.map((layer) => layer.id));

  for (const [layerId, properties] of Object.entries(FIXED_PAINT_OVERRIDES)) {
    if (!layerIds.has(layerId)) continue;
    for (const [property, value] of Object.entries(properties)) {
      setPaintProperty(map, layerId, property, value);
    }
  }

  for (const layer of layers) {
    const lineColor = layer.type === "line" ? roadLineColor(layer.id) : null;
    if (lineColor) setPaintProperty(map, layer.id, "line-color", lineColor);

    if (layer.type !== "symbol" || PRESERVE_COLORED_SHIELDS.has(layer.id)) continue;
    if (layer.paint && "text-color" in layer.paint) {
      setPaintProperty(map, layer.id, "text-color", MAP_PALETTE.label);
    }
    if (layer.paint && "text-halo-color" in layer.paint) {
      setPaintProperty(map, layer.id, "text-halo-color", MAP_PALETTE.land);
    }
  }
}
