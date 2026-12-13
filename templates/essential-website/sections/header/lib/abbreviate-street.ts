// The bar's short street: a street address with its directionals and type in their USPS
// abbreviations, "13770 North 78th Street" → "13770 N 78th St". A word is abbreviated only
// in its address role: "100 North Street" keeps "North" (it is the name) and "Avenue of the
// Americas" keeps "Avenue" (it leads). Only a value that opens with a house number is an
// address; a property name ("The Lane") comes back as written.

/** Full form → abbreviation, keyed by both forms lower-cased, so an address that is
 *  already abbreviated is still read for its positions. */
const byBothForms = (pairs: Record<string, string>): Readonly<Record<string, string>> =>
  Object.fromEntries(Object.entries(pairs).flatMap(([full, short]) => [[full, short], [short.toLowerCase(), short]]));

// USPS Publication 28 street suffixes.
const STREET_TYPES = byBothForms({
  alley: "Aly", avenue: "Ave", boulevard: "Blvd", circle: "Cir", court: "Ct", crescent: "Cres",
  drive: "Dr", expressway: "Expy", freeway: "Fwy", highway: "Hwy", lane: "Ln", parkway: "Pkwy",
  place: "Pl", plaza: "Plz", road: "Rd", square: "Sq", street: "St", terrace: "Ter", trail: "Trl",
});

const DIRECTIONS = byBothForms({
  north: "N", south: "S", east: "E", west: "W",
  northeast: "NE", northwest: "NW", southeast: "SE", southwest: "SW",
});

/** A word's lookup key: lower-cased, without a trailing period ("St." reads as "st"). */
const key = (word: string | undefined): string => (word ?? "").toLowerCase().replace(/\.$/, "");

/** The abbreviation in the word's own case: an all-caps word gets an all-caps form. */
const inCase = (word: string, short: string): string =>
  word.length > 1 && word === word.toUpperCase() ? short.toUpperCase() : short;

/** The street with its USPS abbreviations. Text after a first comma ("…, Unit 4") is kept
 *  as written; a value that does not open with a house number is returned unchanged. */
export function abbreviateStreet(value: string): string {
  const comma = value.indexOf(",");
  const street = comma === -1 ? value : value.slice(0, comma);
  const rest = comma === -1 ? "" : value.slice(comma);
  const words = street.trim().split(/\s+/).filter((word) => word !== "");
  if (!/^\d/.test(words[0] ?? "")) return value;

  // Positions, read from the end: an optional post-directional after a type, the type,
  // then an optional pre-directional right after the number.
  let end = words.length;
  const postDirectional = end >= 4 && key(words[end - 1]) in DIRECTIONS && key(words[end - 2]) in STREET_TYPES;
  if (postDirectional) end -= 1;
  const typeAt = key(words[end - 1]) in STREET_TYPES ? end - 1 : -1;
  const nameEnd = typeAt === -1 ? end : typeAt;
  const preDirectional = key(words[1]) in DIRECTIONS && nameEnd - 2 >= 1;
  const nameStart = preDirectional ? 2 : 1;

  const short = words.map((word, at) => {
    if (at === 1 && preDirectional) return inCase(word, DIRECTIONS[key(word)] ?? word);
    if (at === typeAt && nameEnd > nameStart) return inCase(word, STREET_TYPES[key(word)] ?? word);
    if (at === words.length - 1 && postDirectional) return inCase(word, DIRECTIONS[key(word)] ?? word);
    return word;
  });
  return short.join(" ") + rest;
}
