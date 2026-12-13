// The contract between available-units and the footer: a unit's contact link stamps its
// label on the footer element's dataset and dispatches this event with it, and the footer's
// lead form preselects that unit (the dataset covers a footer that hydrates later).
export const UNIT_INTEREST_EVENT = "homepages:footer-unit-interest";
export const UNIT_INTEREST_DATASET_KEY = "unitInterest";

export function footerSectionIdFromHref(href: string): string | null {
  if (!href.startsWith("#") || href.length < 2) return null;
  return href.slice(1);
}

/**
 * The unit a lead form sends without asking: on a one-unit property that unit is the
 * answer, so the header's visit form and the footer's lead form draw no unit picker and
 * submit it as if chosen. `""` for none or several (several: the visitor chooses).
 */
export function soleUnitLabel(labels: readonly string[]): string {
  return labels.length === 1 ? (labels[0] ?? "") : "";
}
