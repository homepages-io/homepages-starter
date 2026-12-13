// The property facts the writes read. A declared read is an intake ask: the units read
// is what the middle and right panels draw, so the brochure asks for it.
import { facts } from "@homepages/concrete";

export const PROPERTY = [
  facts.address,
  facts.listing_intent,
  facts.units,
  facts.description,
  facts.uploads,
] as const;
