/** "1234 Maple Avenue · Brooklyn, NY": the street, the separator, then the locality,
 *  either half dropping out when absent; null when both are. The cover's eyebrow joins
 *  on " · ", the close's ghost marquee on a space. */
export function addressLine(street: string | null, city: string | null, state: string | null, separator: string): string | null {
  const locality = [city, state]
    .map((part) => (part ?? "").trim())
    .filter(Boolean)
    .join(", ");
  return [(street ?? "").trim(), locality].filter(Boolean).join(separator) || null;
}
