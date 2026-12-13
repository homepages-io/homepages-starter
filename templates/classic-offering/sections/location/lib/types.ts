// The location page's five types and the maps each may draw, for the section and its islands.
// A type sets the figures, the
// talking points and the default map; the main map is whichever best answers the listing's
// biggest location doubt, so it can be picked apart from the type. DOM-free.

export const TYPES = ["office", "retail", "center", "industrial", "investment"] as const;
export type Type = (typeof TYPES)[number];

export const MAPS = ["times", "foot", "drive", "built", "growth", "transit"] as const;
export type MapKind = (typeof MAPS)[number];

/** The map each type draws when the listing names no doubt another map answers better. */
export const DEFAULT_MAP: Record<Type, MapKind> = { office: "times", retail: "foot", center: "drive", industrial: "drive", investment: "built" };

/** The editor's names for the maps; `auto` is the type's own. */
export const MAP_OPTIONS = [
  { value: "auto", label: "The listing type's own map" },
  { value: "times", label: "Time to places" },
  { value: "foot", label: "Customers on foot" },
  { value: "drive", label: "15-minute drive" },
  { value: "built", label: "What's being built" },
  { value: "growth", label: "Growth" },
  { value: "transit", label: "Getting here" },
] as const;

/**
 * The line over the talking points, naming the map. What's being built and growth share one:
 * with the City's records out of reach the page draws growth, and its words must hold for both.
 */
export const TITLES: Record<MapKind, string> = {
  times: "Time to places · 8 am by car",
  foot: "Customers on foot",
  drive: "15-minute drive · 8 am",
  built: "How the area is changing",
  growth: "How the area is changing",
  transit: "Getting here · walk times",
};

/**
 * The map a page draws: the one picked, else its type's. Boston alone publishes the
 * development records, so elsewhere what's being built gives way to growth.
 */
export function mapOf(type: Type, picked: string | null | undefined, boston: boolean): MapKind {
  const kind = MAPS.find((m) => m === picked) ?? DEFAULT_MAP[type];
  return kind === "built" && !boston ? "growth" : kind;
}
