// The header band's two values. Every slide declares the band's slots itself (a page
// places one section), and all ten derive them here from the same address, which is why
// nothing has to reconcile the copies.

import type { AddressValue } from "@homepages/concrete";

/** "Queensway" from `address.street_no_type` ("1112 Queensway"): the street name alone.
 *  The fact already drops the type suffix ("Blvd"); the house number goes too, since it
 *  is what separates a mailing label from a wordmark. A street that is only a number
 *  keeps it rather than leaving the band blank. */
export function streetWordmark(streetNoType: string): string {
  return streetNoType.replace(/^\s*\d+\S*\s+/, "").trim();
}

/** The band's `name` slot. A compute reads the address as its stored parts, which type
 *  no `street_no_type`; the facts document carries it, and the street stands in when it
 *  is absent. */
export const bandName = (address: (Pick<AddressValue, "street"> & { readonly street_no_type?: string | null }) | null): string =>
  streetWordmark(address?.street_no_type ?? address?.street ?? "");

/** The band's `city` slot: the address's city, or nothing. */
export const bandCity = (city: string | null): string | null => (city ?? "").trim() || null;
