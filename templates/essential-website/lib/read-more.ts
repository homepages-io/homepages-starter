/**
 * The folded preview and the rest of a text over `budget` characters. Cut at the last word
 * boundary that fits, never back to a sentence end: the preview runs the length the
 * design was drawn for, mid-phrase if need be.
 */
export function splitTextForReadMore(text: string, budget: number): { preview: string; rest: string } {
  const value = text.trim();
  if (value.length <= budget) return { preview: value, rest: "" };
  const head = value.slice(0, budget + 1);
  const space = head.search(/\s\S*$/);
  const cut = space > 0 ? space : budget;
  return { preview: value.slice(0, cut).trimEnd(), rest: value.slice(cut).trimStart() };
}
