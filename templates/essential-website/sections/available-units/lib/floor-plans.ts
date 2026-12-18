import type { ImageValue, MediaValue } from "@homepages/concrete";

/** One floor of a unit: its plan image and the floor the agent named, if any. */
export type UnitPlan = { image: ImageValue; floor: string | null };

/** A unit's floor plans in display order, one image per floor (a PDF's its first page, its preview); a plan with no image is dropped. */
export function unitPlans(
  floorPlans: ReadonlyArray<{ media: MediaValue | null; floor: string | null }> | null | undefined,
): UnitPlan[] {
  return (floorPlans ?? []).flatMap(({ media, floor }) => {
    const image = media?.option === "image" ? media.value : media?.option === "document" ? media.value.poster : null;
    return image ? [{ image, floor }] : [];
  });
}

/** `null` is what `<Image>` reads as absent media, so an unresolvable plan draws its empty box. */
export function planImage(plan: UnitPlan): ImageValue | null {
  return plan.image.url ? plan.image : null;
}

/** A plan's tab label: the floor the agent named, else its ordinal. */
export function floorLabel(plan: UnitPlan, index: number): string {
  const label = plan.floor?.trim();
  return label ? label : `Floor ${index + 1}`;
}

/** A plan image's alt: the floor it draws, or "Floor plan" for an unnamed one. */
export function planAlt(plan: UnitPlan): string {
  return plan.floor?.trim() || "Floor plan";
}
