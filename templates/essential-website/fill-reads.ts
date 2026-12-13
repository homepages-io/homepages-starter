// The property facts the writes read. A declared read is an intake ask, so a fill's
// `reads` names only what its brief uses.
import { facts } from "@homepages/concrete";

export const PROPERTY = [
  facts.address,
  facts.listing_intent,
  facts.units,
  facts.description,
  facts.uploads,
] as const;
