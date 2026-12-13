// The wordmark's short street: the street line without its street type, "27 Linden Lane" →
// "27 Linden". Only the LAST type word goes, and only when a number and one word of name
// stay before it, so a street named "Lane" keeps its name. A trailing compass word goes
// with the type ("1321 5th Avenue North" → "1321 5th"); a leading one is name.

// Street-type words, as written or as USPS abbreviates them.
const STREET_TYPES: ReadonlySet<string> = new Set([
  "street", "str", "st", "avenue", "aven", "av", "ave", "road", "rd", "drive", "dr",
  "boulevard", "blvd", "lane", "ln", "court", "ct", "circle", "cir", "place", "pl",
  "terrace", "ter", "parkway", "pkwy", "highway", "hwy", "way", "trail", "trl",
  "square", "sq", "loop", "point", "pt",
]);

const COMPASS_WORDS: ReadonlySet<string> = new Set([
  "north", "n", "south", "s", "east", "e", "west", "w",
  "northeast", "ne", "northwest", "nw", "southeast", "se", "southwest", "sw",
]);

/** Tokens a street keeps before its type: the number and at least one word of name. */
const MIN_NAMED_TOKENS = 2;

/** `street` without its street type, or `""` for no street. */
export function streetWithoutType(street: string | null | undefined): string {
  const tokens = (street ?? "").trim().split(/\s+/).filter((token) => token !== "");
  const word = (index: number): string => (tokens[index] ?? "").replace(/\.$/, "").toLowerCase();
  let end = tokens.length;
  if (end > MIN_NAMED_TOKENS + 1 && COMPASS_WORDS.has(word(end - 1))) end -= 1;
  if (end - 1 >= MIN_NAMED_TOKENS && STREET_TYPES.has(word(end - 1))) return tokens.slice(0, end - 1).join(" ");
  return tokens.join(" ");
}
