// The Mapbox account and style every map page draws with.

import type { StyleSpecification } from "mapbox-gl";

import mapStyle from "../assets/map-style.json";

// A public `pk.*` token, a source literal on purpose: it ships readable in the bundle
// anyway, and an env + `define` would blank the map outside the publish bundler. The
// boundary is the account's usage limit and billing alert. The `travisfalk` account, as
// every map in the library draws with; it also signs the walk-zone and walk-time
// requests (./fetch.ts).
export const MAPBOX_TOKEN = "pk.eyJ1IjoidHJhdmlzZmFsayIsImEiOiJjbWp4MG9udmY1b3RsM2ZvYjBpZ295cW9pIn0.54CRi_vttEgxmxJBgE3euA";

// The map style is the shared Studio style recoloured to the Stone set — a warm off-white land, soft blue water, sage
// parks, white roads on warm casings, flat buildings a shade off the ground — with the
// icon layers dropped. Its tiles and glyphs load through the token above.
export const MAPBOX_STYLE = mapStyle as unknown as StyleSpecification;
