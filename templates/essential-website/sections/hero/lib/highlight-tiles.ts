// Which hero stats draw, and where. The row's order on the page is fixed; what varies is
// the set: mobile has room for three tiles, the `lg` bar for every stat.

export type HighlightStat = "residences" | "beds" | "baths" | "price" | "sqft";

/** Where a stat's tile draws: on every width, from `lg` only, or nowhere. */
export type TilePlacement = "all" | "desktop" | "none";

const MOBILE_TILES = 3;

// The order stats claim the three mobile tiles in: a building's count, its bedrooms and its
// starting price, then the bathrooms (a lone home has no count, so they take the third
// tile), then the square feet.
const PREFERENCE: readonly HighlightStat[] = ["residences", "beds", "price", "baths", "sqft"];

const PRIMARY: readonly HighlightStat[] = ["residences", "beds", "baths", "price"];

/**
 * Places each stat by what the property has. The square feet are a stand-in: they draw
 * only where fewer than three of the other stats are present, to fill the third tile.
 * Mobile takes the first three drawn stats by preference; the bar from `lg` takes them all.
 */
export function placeHighlightTiles(present: Readonly<Record<HighlightStat, boolean>>): Record<HighlightStat, TilePlacement> {
  const primaryCount = PRIMARY.filter((stat) => present[stat]).length;
  const drawn = PREFERENCE.filter((stat) => present[stat] && (stat !== "sqft" || primaryCount < MOBILE_TILES));
  const onMobile = new Set(drawn.slice(0, MOBILE_TILES));
  const placement = (stat: HighlightStat): TilePlacement =>
    onMobile.has(stat) ? "all" : drawn.includes(stat) ? "desktop" : "none";
  return {
    residences: placement("residences"),
    beds: placement("beds"),
    baths: placement("baths"),
    price: placement("price"),
    sqft: placement("sqft"),
  };
}
