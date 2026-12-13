// The property facts the writes read: the address, the listing intent, the unit mix, the
// owner's narrative and the uploads, whose documents intake distils into notes. A declared
// read is an intake ask; `units` asks nothing more here, since the cover and the residence
// slide bind the first unit row anyway.
import { facts } from "@homepages/concrete";

export const PROPERTY = [
  facts.address,
  facts.listing_intent,
  facts.units,
  facts.description,
  facts.uploads,
] as const;
