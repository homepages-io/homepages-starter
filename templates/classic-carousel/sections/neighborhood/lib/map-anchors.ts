// The DOM contract between the neighborhood render and its map island, and the camera
// it frames: any element in the map frame carrying a finite `data-map-lat`/`data-map-lng`
// pair is a pin the island places. DOM-free, so it tests without a browser.

export type Coord = { lat: number; lng: number };

/** An attribute pair as a coordinate, or null unless it parses to two finite numbers. */
export function parseAnchor(lat: string | null, lng: string | null): Coord | null {
  // `Number("")` is 0, so a blank attribute would otherwise pin a place off the Gulf of
  // Guinea rather than being rejected.
  if (lat === null || lng === null || lat.trim() === "" || lng.trim() === "") return null;
  const latN = Number(lat);
  const lngN = Number(lng);
  if (!Number.isFinite(latN) || !Number.isFinite(lngN)) return null;
  return { lat: latN, lng: lngN };
}

/** A stable key for a set of anchors, in order: the island keys its engine on the
 *  centre's and refits on the pins', never on an object's identity. `[]` keys `""`. */
export function anchorSignature(coords: readonly Coord[]): string {
  return coords.map((c) => `${c.lat},${c.lng}`).join("|");
}

/** The south-west and north-east corners, as Mapbox's `LngLatBoundsLike` takes them. */
export type CameraBox = [[number, number], [number, number]];

/**
 * The box the camera fits. With a centre, every pin is mirrored through it, so the box
 * is symmetric about the property and the fit centres what the slide is about; without
 * one (an ungeocoded draft) the pins fit on their own. Null when there is nothing beside
 * the centre to frame: the camera keeps its lone-property zoom.
 */
export function cameraBox(center: Coord | null, pins: readonly Coord[]): CameraBox | null {
  const places = center ? pins.filter((p) => p.lat !== center.lat || p.lng !== center.lng) : pins;
  if (places.length === 0) return null;
  const points = center ? [center, ...places.flatMap((p) => [p, { lat: 2 * center.lat - p.lat, lng: 2 * center.lng - p.lng }])] : places;
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  return [
    [Math.min(...lngs), Math.min(...lats)],
    [Math.max(...lngs), Math.max(...lats)],
  ];
}
