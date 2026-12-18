// The two hidden slots every content page's frame prints: the property on the ink bar
// and the brokerage in the foot. Each content section declares its own pair from these,
// so the frame needs no section of its own (a page holds one section).
import { compute, facts, text } from "@homepages/concrete";

import { Cover } from "../sections/cover/section";

/** "The Corbel · Royal Oak": the cover's name, then the address's city. */
export function frameSlots() {
  // The first contact, whose brokerage the foot prints: a rule, not a slot.
  const contact = compute({ reads: [facts.contacts] }, (contacts) => contacts[0] ?? null);
  return {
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
