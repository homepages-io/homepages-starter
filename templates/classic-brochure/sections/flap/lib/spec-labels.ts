// The flap's spec-row labels: the vocabulary the rows' pick chooses from and the editor
// offers (the select is creatable, so a user may name a row the list lacks).

export type SpecLabel = { value: string; label: string };

export const SPEC_LABELS = [
  { value: "residences", label: "Residences" },
  { value: "bed-bath", label: "Bed / Bath" },
  { value: "interior", label: "Interior" },
  { value: "outdoor", label: "Outdoor" },
  { value: "parking", label: "Parking" },
  { value: "hoa", label: "HOA" },
  { value: "lot", label: "Lot" },
  { value: "elevator", label: "Elevator" },
  { value: "year-built", label: "Year built" },
  { value: "price", label: "Price" },
] as const satisfies readonly SpecLabel[];

/** A label's printed form; a created label prints as the user typed it. */
export function specLabel(value: string | null | undefined): string {
  if (!value) return "";
  return SPEC_LABELS.find((entry) => entry.value === value)?.label ?? value;
}
