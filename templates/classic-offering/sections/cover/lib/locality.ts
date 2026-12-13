import type { AddressValue } from "@homepages/concrete";

/**
 * "Jamaica Plain, MA 02130" from the address parts, or null when it would be empty.
 *
 * The platform serves the parts and nothing else, so assembling a display line is
 * presentation, a copy by value: no platform mechanism shares a helper across sections or
 * templates. The cover prints it uppercase through CSS, so the VALUE stays
 * title-case and an editor sees what they typed.
 */
export function localityLine(address: AddressValue | null): string | null {
  if (address === null) return null;
  const city = (address.city ?? "").trim();
  const region = [address.state, address.postal].map((p) => (p ?? "").trim()).filter(Boolean).join(" ");
  return [city, region].filter(Boolean).join(", ") || null;
}
