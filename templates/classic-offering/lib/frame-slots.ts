// The two hidden slots every content page's frame prints: the property on the ink bar
// and the brokerage in the foot. Each content section declares its own pair from these,
// so the frame needs no section of its own (a page holds one section).
import { compute, facts, row, text } from "@homepages/concrete";

import { Cover } from "../sections/cover/section";

/** "The Corbel · Royal Oak": the cover's name, then the address's city. */
export function frameSlots() {
  const contact = row({ label: "Contact", from: facts.contacts, hidden: true });
  return {
    contact,
    bar_property: text.short({
      label: "Property",
      hidden: true,
      source: compute({ reads: [Cover.slots.cover.fields.name, facts.address] }, (name, address) =>
        [name, address?.city].filter(Boolean).join(" · "),
      ),
    }),
    brokerage: text.short({ label: "Brokerage", hidden: true, source: contact.org_name }),
  };
}
