// The window events the section's two islands talk over. NeighborhoodMap is its own
// frameless island so Mapbox never enters the renderer, which leaves it no shared React
// tree with NeighborhoodExplorer; every detail carries `sectionId` so two instances on one
// page ignore each other.

import type { NeighborhoodCategory, NeighborhoodState } from "./neighborhood-state";

/** Explorer → map: the panel state after every change. */
export const MAP_STATE_EVENT = "homepages:neighborhood-map-state";
export type MapStateDetail = NeighborhoodState & { sectionId: string; reduceMotion: boolean };

/** Map → explorer: a pin was clicked. */
export const MAP_POI_SELECTION_EVENT = "homepages:neighborhood-poi-select";
export type PoiSelectionDetail = { sectionId: string; category: NeighborhoodCategory; poiId: string };

/** Map → explorer: the map failed to load (or recovered), so the explorer shows its notice. */
export const MAP_FAILURE_EVENT = "homepages:neighborhood-map-failure";
export type MapFailureDetail = { sectionId: string; failed: boolean };

/** Map card → both: the open place card's close button. */
export const MAP_POI_CLOSE_EVENT = "homepages:neighborhood-poi-close";
export type PoiCloseDetail = { sectionId: string };
