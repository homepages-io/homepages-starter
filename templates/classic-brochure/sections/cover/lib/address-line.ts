/** The parts of an address the cover prints; any may be unanswered. */
export type AddressParts = {
  street?: string | null;
  city?: string | null;
  state?: string | null;
};

const present = (part: string | null | undefined): part is string => typeof part === "string" && part.trim() !== "";

/**
 * The cover's footer line: "618 20th Street · San Francisco, CA". A missing part drops
 * with its separator; nothing at all is `null`, so the slot reads as empty.
 */
export function coverAddressLine(address: AddressParts | null | undefined): string | null {
  if (!address) return null;
  const locality = [address.city, address.state].filter(present).map((part) => part.trim()).join(", ");
  const line = [address.street, locality].filter(present).map((part) => part.trim()).join(" · ");
  return line === "" ? null : line;
}
