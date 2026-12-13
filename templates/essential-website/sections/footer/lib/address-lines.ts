import type { AddressValue } from "@homepages/concrete";

export type AddressLinePair = { street: string; locality: string };

/** An address as the footer prints it: the street (and unit) over "City, ST 00000". */
export function addressLines(address: AddressValue | null): AddressLinePair {
  if (!address) return { street: "", locality: "" };
  const street = [address.street, address.unit].filter(Boolean).join(", ");
  const region = [address.state, address.postal].filter(Boolean).join(" ");
  const locality = [address.city, region].filter(Boolean).join(", ");
  return { street, locality };
}

/** The same address on one line, as the marquee runs it. */
export function addressLine(address: AddressValue | null): string {
  const { street, locality } = addressLines(address);
  return [street, locality].filter(Boolean).join(", ");
}
