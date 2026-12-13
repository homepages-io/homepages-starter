/** The inside left panel's three layouts: five photos, three with text, one with text. */
export type PhotoLayout = "five" | "three" | "one";

/**
 * The layout the grid's boxes earn, from whether each holds a photo. Each grid pick declines
 * when no distinct strong photo remains, so the count present is the decision about number
 * and quality, and a user filling or emptying a box moves it: all five fill the five-photo
 * grid, three or four the three-photo panel, fewer the one-photo panel.
 */
export function photoLayout(grid: readonly unknown[]): PhotoLayout {
  const present = grid.filter(Boolean).length;
  if (present >= 5) return "five";
  if (present >= 3) return "three";
  return "one";
}
