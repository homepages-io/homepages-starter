"use client";

// The Mapbox map: the home pin, the visible categories' pins and the open place's card.
// Frameless (`serverFrame = false`) so mapbox-gl stays out of the renderer bundle; it
// mounts into the host NeighborhoodExplorer renders and follows that island's state
// (./lib/map-events.ts). The card is built as DOM because Mapbox owns the marker nodes.

import type { IslandEditor, IslandServerFrame, PoiValue, SlotBindingMap } from "@homepages/concrete";
import { bindItems, slotAddress } from "@homepages/concrete";
import mapboxgl from "mapbox-gl";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import artsCultureIcon from "./assets/arts-culture.svg";
import cafesRestaurantsIcon from "./assets/cafe-restaurant.svg";
import directionsCarIcon from "./assets/directions-car.svg";
import homePinIcon from "./assets/home-pin.svg";
import parksIcon from "./assets/parks.svg";
import publicTransportationIcon from "./assets/public-transportation.svg";
import shoppingIcon from "./assets/shopping.svg";
import {
  activeCardGeometry,
  CARD_EDGE_INSET,
  getActivePoiCameraOptions,
  getActivePoiRestoreOptions,
  getCardOverflowCorrection,
  getNeighborhoodMapBounds,
  getNeighborhoodMapFitPadding,
  getNeighborhoodMapResetOptions,
  INITIAL_NEIGHBORHOOD_MAP_ZOOM,
  MAX_NEIGHBORHOOD_FIT_ZOOM,
  type NeighborhoodMapView,
} from "./lib/map-camera";
import {
  MAP_FAILURE_EVENT,
  MAP_POI_CLOSE_EVENT,
  MAP_POI_SELECTION_EVENT,
  MAP_STATE_EVENT,
  type MapFailureDetail,
  type MapStateDetail,
  type PoiCloseDetail,
  type PoiSelectionDetail,
} from "./lib/map-events";
import { applyMapPalette, simplifyMap } from "./lib/map-palette";
import {
  getVisibleMapPlaces,
  INITIAL_NEIGHBORHOOD_STATE,
  NEIGHBORHOOD_DESKTOP_BREAKPOINT,
  type NeighborhoodCategory,
  type NeighborhoodState,
} from "./lib/neighborhood-state";
import { formatDistance } from "./lib/poi-rows";
import type { Neighborhood } from "./section";

export const editor = { live: true } satisfies IslandEditor;
export const serverFrame = false satisfies IslandServerFrame<typeof editor>;

/** The section's whole binding map — its islands render every one of its slots. */
type NeighborhoodBindings = SlotBindingMap<typeof Neighborhood.schema>;

/** A place the map can pin and select: one with an id and a position. */
type MappedPlace = PoiValue & { id: string; lat: number; lng: number };

function mappedPlaces(rows: readonly { value: PoiValue }[]): MappedPlace[] {
  return rows.map((row) => row.value).filter((place): place is MappedPlace => place.id !== null && place.lat !== null && place.lng !== null);
}

// A public `pk.` token: Mapbox GL reads it in the browser.
const MAPBOX_ACCESS_TOKEN =
  "pk.eyJ1IjoidHJhdmlzZmFsayIsImEiOiJjbWp4MG9udmY1b3RsM2ZvYjBpZ295cW9pIn0.54CRi_vttEgxmxJBgE3euA";

/** How far the side panel reaches into the map, measured from the map's left edge. */
function neighborhoodPanelInset(mapCanvas: HTMLElement): number {
  if (window.innerWidth < NEIGHBORHOOD_DESKTOP_BREAKPOINT) return 0;
  const panel = mapCanvas.closest("section")?.querySelector<HTMLElement>("[data-neighborhood-panel]");
  if (!panel) return 0;
  return Math.max(0, panel.getBoundingClientRect().right - mapCanvas.getBoundingClientRect().left);
}

/** How far the open mobile place list reaches down into the map, from the map's top edge. */
function neighborhoodDropdownInset(mapCanvas: HTMLElement): number {
  if (window.innerWidth >= NEIGHBORHOOD_DESKTOP_BREAKPOINT) return 0;
  const list = mapCanvas.closest("section")?.querySelector<HTMLElement>("[data-neighborhood-dropdown]");
  if (!list) return 0;
  return Math.max(0, list.getBoundingClientRect().bottom - mapCanvas.getBoundingClientRect().top);
}

function reportFailure(sectionId: string, failed: boolean): void {
  const detail: MapFailureDetail = { sectionId, failed };
  window.dispatchEvent(new CustomEvent(MAP_FAILURE_EVENT, { detail }));
}

// The design draws the map as a picture: Streets supplies the live data, ./lib/map-palette.ts the look.
const MAP_STYLE = "mapbox://styles/mapbox/streets-v12";

const CATEGORY_ICONS: Record<NeighborhoodCategory, string> = {
  cafes_restaurants: cafesRestaurantsIcon,
  parks: parksIcon,
  arts_culture: artsCultureIcon,
  shopping: shoppingIcon,
  public_transportation: publicTransportationIcon,
};

type MapState = NeighborhoodState & { reduceMotion: boolean };

export default function NeighborhoodMap({
  bindings,
  sectionId,
  mapHostId,
}: {
  bindings: NeighborhoodBindings;
  sectionId: string;
  mapHostId: string;
}): ReactNode {
  const mapRef = useRef<mapboxgl.Map | null>(null);
  // The category and list state the camera was last framed for.
  const mapCategoryRef = useRef<string | null>(null);
  const fitCategoryRef = useRef<((animate: boolean) => void) | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const preActivePoiViewRef = useRef<NeighborhoodMapView | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [mapDimensions, setMapDimensions] = useState({ width: 0, height: 0 });
  const [mapState, setMapState] = useState<MapState>({
    ...INITIAL_NEIGHBORHOOD_STATE,
    reduceMotion: false,
  });
  const categories = useMemo<Record<NeighborhoodCategory, MappedPlace[]>>(
    () => ({
      cafes_restaurants: mappedPlaces(bindItems(bindings.cafes_restaurants)),
      parks: mappedPlaces(bindItems(bindings.parks)),
      arts_culture: mappedPlaces(bindItems(bindings.arts_culture)),
      shopping: mappedPlaces(bindItems(bindings.shopping)),
      public_transportation: mappedPlaces(bindItems(bindings.public_transportation)),
    }),
    [bindings.arts_culture, bindings.cafes_restaurants, bindings.parks, bindings.public_transportation, bindings.shopping],
  );
  const places = useMemo(
    () => getVisibleMapPlaces(categories, mapState.category, mapState.activePoiId, mapState.categoryFilterApplied),
    [categories, mapState.activePoiId, mapState.category, mapState.categoryFilterApplied],
  );
  const latitude = bindings.property_latitude.value;
  const longitude = bindings.property_longitude.value;
  const hasMapSize = mapDimensions.width > 0 && mapDimensions.height > 0;

  useEffect(() => {
    const host = document.getElementById(mapHostId);
    if (!host) return undefined;
    const measure = (): void => {
      const next = { width: host.clientWidth, height: host.clientHeight };
      setMapDimensions((current) =>
        current.width === next.width && current.height === next.height ? current : next,
      );
      mapRef.current?.resize();
      // A resize keeps the old centre and zoom; re-frame so the view stays the one a
      // category click gives (an open place card keeps its own camera).
      fitCategoryRef.current?.(false);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    return () => observer.disconnect();
  }, [mapHostId]);

  // The explorer may have broadcast before this island hydrated: start from the state it
  // stamps on the host, then follow its events.
  useEffect(() => {
    const host = document.getElementById(mapHostId);
    const category = host?.dataset.neighborhoodCategory as NeighborhoodCategory | undefined;
    if (category && category in CATEGORY_ICONS) {
      setMapState({
        category,
        categoryDropdownOpen: host?.dataset.neighborhoodCategoryOpen === "true",
        categoryFilterApplied: host?.dataset.neighborhoodCategoryFilterApplied === "true",
        activePoiId: host?.dataset.neighborhoodActivePoi || null,
        reduceMotion: host?.dataset.neighborhoodReduceMotion === "true",
      });
    }

    const handleMapState = (event: Event): void => {
      const detail = (event as CustomEvent<MapStateDetail>).detail;
      if (detail?.sectionId !== sectionId) return;
      setMapState({
        category: detail.category,
        categoryDropdownOpen: detail.categoryDropdownOpen,
        categoryFilterApplied: detail.categoryFilterApplied,
        activePoiId: detail.activePoiId,
        reduceMotion: detail.reduceMotion,
      });
    };
    window.addEventListener(MAP_STATE_EVENT, handleMapState);
    return () => window.removeEventListener(MAP_STATE_EVENT, handleMapState);
  }, [mapHostId, sectionId]);

  useEffect(() => {
    const host = document.getElementById(mapHostId);
    if (!host || !hasMapSize || latitude == null || longitude == null) return undefined;

    mapboxgl.accessToken = MAPBOX_ACCESS_TOKEN;
    let map: mapboxgl.Map;
    try {
      map = new mapboxgl.Map({
        container: host,
        style: MAP_STYLE,
        center: [longitude, latitude],
        zoom: INITIAL_NEIGHBORHOOD_MAP_ZOOM,
        projection: "mercator",
        touchZoomRotate: true,
        // Touch: one finger scrolls the page, two fingers pan and pinch the map. Wheel:
        // plain scrolling passes to the page, ⌘/Ctrl + wheel and trackpad pinch zoom.
        // styles.css hides the hint overlay Mapbox shows for this mode.
        cooperativeGestures: true,
        attributionControl: false,
        logoPosition: "bottom-left",
      });
      map.addControl(new mapboxgl.AttributionControl({ compact: false }), "bottom-right");
    } catch {
      reportFailure(sectionId, true);
      return undefined;
    }

    mapRef.current = map;
    let loaded = false;
    const handleLoad = (): void => {
      loaded = true;
      applyMapPalette(map);
      simplifyMap(map);
      map.resize();
      setMapReady(true);
      reportFailure(sectionId, false);
    };
    // Only a failure before the first load blanks the map; a later tile error does not.
    const handleError = (): void => {
      if (!loaded) reportFailure(sectionId, true);
    };
    map.on("load", handleLoad);
    map.once("error", handleError);

    const propertyMarker = document.createElement("div");
    propertyMarker.className =
      "z-30 flex size-[3.75rem] items-center justify-center rounded-full bg-ink shadow-map-pin-mobile bp1440:size-[4.4375rem] bp1440:shadow-map-pin";
    propertyMarker.setAttribute("aria-label", "Property location");
    const propertyGlyph = document.createElement("img");
    propertyGlyph.src = homePinIcon;
    propertyGlyph.alt = "";
    propertyGlyph.className = "h-5 w-6";
    propertyMarker.append(propertyGlyph);
    const marker = new mapboxgl.Marker({ element: propertyMarker }).setLngLat([longitude, latitude]).addTo(map);

    return () => {
      marker.remove();
      markersRef.current.forEach((poiMarker) => poiMarker.remove());
      markersRef.current = [];
      map.off("load", handleLoad);
      map.off("error", handleError);
      map.remove();
      mapRef.current = null;
      mapCategoryRef.current = null;
      setMapReady(false);
    };
  }, [hasMapSize, latitude, longitude, mapHostId, sectionId]);

  // Frames the open category: all its pins and the home pin, clear of the edges, the
  // desktop panel and the open mobile place list. Every fit goes through here, so the
  // first view, a category click and a resize all land on the same framing.
  useEffect(() => {
    fitCategoryRef.current = (animate: boolean): void => {
      const map = mapRef.current;
      if (!map || !mapReady || mapState.activePoiId || latitude == null || longitude == null) return;
      const container = map.getContainer();
      const duration = animate && !mapState.reduceMotion ? 500 : 0;
      const categoryBounds = getNeighborhoodMapBounds(categories[mapState.category], {
        lng: longitude,
        lat: latitude,
      });
      if (!categoryBounds) {
        map.flyTo({ ...getNeighborhoodMapResetOptions(longitude, latitude, mapState.reduceMotion), duration });
        return;
      }
      map.fitBounds(categoryBounds, {
        padding: getNeighborhoodMapFitPadding(
          window.innerWidth,
          neighborhoodPanelInset(container),
          { width: container.clientWidth, height: container.clientHeight },
          neighborhoodDropdownInset(container),
        ),
        maxZoom: MAX_NEIGHBORHOOD_FIT_ZOOM,
        duration,
      });
    };
  });

  useEffect(() => {
    if (!mapReady) return;
    // Opening or closing the mobile place list changes what the map leaves visible.
    const fitKey = `${mapState.category}:${String(mapState.categoryDropdownOpen)}`;
    const previousKey = mapCategoryRef.current;
    mapCategoryRef.current = fitKey;
    if (previousKey === fitKey) return;
    fitCategoryRef.current?.(true);
  }, [mapReady, mapState.category, mapState.categoryDropdownOpen]);

  useEffect(() => {
    const handlePoiClose = (event: Event): void => {
      const detail = (event as CustomEvent<PoiCloseDetail>).detail;
      if (detail?.sectionId !== sectionId) return;
      const map = mapRef.current;
      const view = preActivePoiViewRef.current;
      preActivePoiViewRef.current = null;
      if (!map || !view) return;
      map.flyTo(getActivePoiRestoreOptions(view, mapState.reduceMotion));
    };
    window.addEventListener(MAP_POI_CLOSE_EVENT, handlePoiClose);
    return () => window.removeEventListener(MAP_POI_CLOSE_EVENT, handlePoiClose);
  }, [mapState.reduceMotion, sectionId]);

  useEffect(() => {
    if (mapState.activePoiId === null) preActivePoiViewRef.current = null;
  }, [mapState.activePoiId]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = places.map(({ category, place }) => {
      const active = place.id === mapState.activePoiId;
      const markerElement = document.createElement("div");
      // Sizes restated in ./lib/map-camera.ts activeCardGeometry. The stacking is inline
      // alone: the active pin and its card above the rest, and above the home pin.
      markerElement.className = "absolute size-[3.75rem] bp1440:size-[4.4375rem]";
      markerElement.style.zIndex = active ? "40" : "10";
      markerElement.dataset.activePoiMarker = active ? "true" : "false";

      const button = document.createElement("button");
      button.type = "button";
      button.className = `flex size-full items-center justify-center rounded-full shadow-map-pin-mobile outline-none transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink bp1440:shadow-map-pin ${active ? "bg-blue hover:bg-blue" : "bg-background hover:bg-divider"}`;
      button.setAttribute("aria-label", `Show ${place.name ?? "place"}`);
      button.setAttribute("aria-pressed", String(active));
      const image = document.createElement("img");
      image.src = CATEGORY_ICONS[category];
      image.alt = "";
      image.className = "size-[1.6875rem] bp1440:size-8";
      button.append(image);
      button.addEventListener("click", () => {
        const detail: PoiSelectionDetail = { sectionId, category, poiId: place.id };
        window.dispatchEvent(new CustomEvent(MAP_POI_SELECTION_EVENT, { detail }));
      });
      markerElement.append(button);
      if (active) markerElement.append(createActivePoiCard(place, sectionId, mapState.reduceMotion));

      return new mapboxgl.Marker({ element: markerElement }).setLngLat([place.lng, place.lat]).addTo(map);
    });
  }, [mapReady, mapState.activePoiId, mapState.category, mapState.reduceMotion, places, sectionId]);

  useEffect(() => {
    const activePoi = places.find(({ place }) => place.id === mapState.activePoiId)?.place;
    const map = mapRef.current;
    if (!activePoi || !map || !mapReady) return undefined;
    if (!preActivePoiViewRef.current) {
      const center = map.getCenter();
      const padding = map.getPadding();
      preActivePoiViewRef.current = {
        center: [center.lng, center.lat],
        zoom: map.getZoom(),
        bearing: map.getBearing(),
        pitch: map.getPitch(),
        padding: {
          top: padding.top ?? 0,
          right: padding.right ?? 0,
          bottom: padding.bottom ?? 0,
          left: padding.left ?? 0,
        },
      };
    }
    let cancelled = false;
    const frame = requestAnimationFrame(() => {
      const layout = {
        ...activeCardGeometry(window.innerWidth),
        mapWidth: mapDimensions.width,
        panelInset: neighborhoodPanelInset(map.getContainer()),
      };
      map.flyTo(getActivePoiCameraOptions(activePoi.lng, activePoi.lat, mapState.reduceMotion, layout));
      // The centring can still leave a card past an edge (a short map, a pin near the
      // panel): once the camera lands, pan the measured overflow back.
      const keepCardOnScreen = (): void => {
        if (cancelled) return;
        const card = document.getElementById(`${sectionId}-active-card`);
        const container = map.getContainer();
        if (!card || !container) return;
        const correction = getCardOverflowCorrection(
          card.getBoundingClientRect(),
          container.getBoundingClientRect(),
          CARD_EDGE_INSET,
        );
        if (correction.x === 0 && correction.y === 0) return;
        map.panBy([correction.x, correction.y], { duration: mapState.reduceMotion ? 0 : 250 });
      };
      map.once("moveend", keepCardOnScreen);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [mapDimensions, mapReady, mapState.activePoiId, mapState.reduceMotion, places, sectionId]);

  return <div />;
}

/** The open place's card, beside its pin inside the marker node. Its width and gap are
 *  restated in ./lib/map-camera.ts activeCardGeometry; it fades in a frame after mounting. */
function createActivePoiCard(place: PoiValue, sectionId: string, reduceMotion: boolean): HTMLDivElement {
  const card = document.createElement("div");
  card.id = `${sectionId}-active-card`;
  card.setAttribute("role", "status");
  card.setAttribute("aria-live", "polite");
  card.className =
    "pointer-events-auto absolute left-[calc(100%+0.5625rem)] top-1/2 z-40 flex w-56 -translate-y-1/2 flex-col bg-background font-body text-ink shadow-map-card transition-opacity duration-[0.4s] ease-out max-bp1440:p-4 bp390:left-[calc(100%+0.8125rem)] bp1440:left-[calc(100%+0.625rem)] bp1440:w-[14.625rem] bp1440:px-5 bp1440:pt-5 bp1440:pb-4 motion-reduce:transition-none";
  card.classList.add(reduceMotion ? "opacity-100" : "opacity-0");

  const header = document.createElement("div");
  const photoAddress = slotAddress({ value: place });
  header.className = `flex items-start justify-between gap-2${photoAddress ? " mb-2" : ""}`;
  const name = document.createElement("p");
  name.className = "min-w-0 text-small font-medium leading-[1.4]";
  name.textContent = place.name;
  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.setAttribute("aria-label", `Close ${place.name ?? "place"}`);
  closeButton.className =
    "-mr-1 -mt-0.5 flex size-6 shrink-0 items-center justify-center text-ink outline-none transition-colors hover:bg-divider focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink";
  closeButton.innerHTML =
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  closeButton.addEventListener("click", () => {
    const detail: PoiCloseDetail = { sectionId };
    window.dispatchEvent(new CustomEvent(MAP_POI_CLOSE_EVENT, { detail }));
  });
  header.append(name, closeButton);
  card.append(header);

  if (photoAddress) {
    const photoGroup = document.createElement("div");
    photoGroup.className = "relative";
    const photo = document.createElement("img");
    photo.src = photoAddress;
    photo.alt = "";
    photo.className = "h-[10.625rem] w-full object-cover";
    photoGroup.append(photo);

    if (place.photo_credit) {
      const attribution = place.google_maps_uri
        ? document.createElement("a")
        : document.createElement("p");
      attribution.className =
        "absolute inset-x-0 bottom-0 block overflow-hidden text-ellipsis whitespace-nowrap bg-ink/60 px-1.5 py-1 text-[0.625rem] leading-[1.2] text-background underline-offset-2 outline-none hover:underline focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-[-0.125rem] focus-visible:outline-background";
      attribution.textContent = place.photo_credit;
      if (attribution instanceof HTMLAnchorElement && place.google_maps_uri) {
        attribution.href = place.google_maps_uri;
        attribution.target = "_blank";
        attribution.rel = "noreferrer";
      }
      photoGroup.append(attribution);
    }
    card.append(photoGroup);
  }

  const metadata = document.createElement("div");
  metadata.className =
    `flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.75rem] leading-[1.4] tracking-[-0.0075rem] text-ink${photoAddress ? " mt-3" : " mt-2"}`;

  if (place.rating) {
    const rating = document.createElement("span");
    rating.className = "flex shrink-0 items-center gap-1";
    const ratingStar = document.createElement("span");
    ratingStar.setAttribute("aria-hidden", "true");
    ratingStar.textContent = "★";
    const ratingValue = document.createElement("span");
    ratingValue.textContent = place.rating.toFixed(1);
    rating.append(ratingStar, ratingValue);
    metadata.append(rating);
  }

  if (place.type_label) {
    const type = document.createElement("span");
    type.className = "shrink-0";
    type.textContent = place.type_label;
    metadata.append(type);
  }

  const distance = formatDistance(place.distance_m);
  if (distance) {
    const distanceGroup = document.createElement("span");
    distanceGroup.className = "flex shrink-0 items-center gap-1";
    const carIcon = document.createElement("img");
    carIcon.src = directionsCarIcon;
    carIcon.alt = "";
    carIcon.setAttribute("aria-hidden", "true");
    carIcon.className = "size-3 shrink-0";
    const distanceLabel = document.createElement("span");
    distanceLabel.textContent = distance;
    distanceGroup.append(carIcon, distanceLabel);
    metadata.append(distanceGroup);
  }
  card.append(metadata);

  if (place.google_maps_uri && !place.photo_credit) {
    const mapLink = document.createElement("a");
    mapLink.href = place.google_maps_uri;
    mapLink.target = "_blank";
    mapLink.rel = "noreferrer";
    mapLink.className =
      "mt-2 text-[0.75rem] leading-[1.4] underline underline-offset-2 outline-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink";
    mapLink.textContent = "View on Google Maps";
    card.append(mapLink);
  }

  if (!reduceMotion) {
    requestAnimationFrame(() => {
      card.classList.replace("opacity-0", "opacity-100");
    });
  }

  return card;
}
