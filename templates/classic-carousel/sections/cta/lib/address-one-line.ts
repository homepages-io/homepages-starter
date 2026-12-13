import type { AddressValue } from "@homepages/concrete";

/** "412 15th Ave E, Suite 2, Seattle, WA 98112": an address on one line, each absent
 *  part dropped and a ZIP+4 shown as its five-digit ZIP; null when it holds no part. */
export function addressOneLine(address: AddressValue | null): string | null {
  if (address === null) return null;
  const present = (part: string | null): part is string => part !== null && part.trim() !== "";
  const postal = address.postal === null ? null : (/^\s*(\d{5})-?\d{4}\s*$/.exec(address.postal)?.[1] ?? address.postal);
  const region = [address.state, postal].filter(present).join(" ");
  const line = [address.street, address.unit, address.city, region].filter(present).join(", ");
  return line === "" ? null : line;
}
