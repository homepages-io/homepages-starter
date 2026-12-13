// Where a map's name tags go: beside their dot, on whichever side is clear, or not at all.
// Greedy, in the order given (the most important first), so a crowded block keeps the
// names that matter and drops the rest rather than printing them over each other.

export type Rect = { x: number; y: number; w: number; h: number };

/** A tag to place: its dot, its text, and how far from the dot's centre it sits (a circle's radius and more). */
export type TagRequest = { key: string; x: number; y: number; text: string; gap?: number };

export type PlacedTag = TagRequest & { side: "left" | "right"; box: Rect };

// The tag is set in `type-small` (8.5pt Inter, 11.33px): an average glyph runs about 6px,
// and the box adds 4px a side. The estimate only has to keep tags apart, not fit them.
const CHAR_PX = 6.1;
const PAD_PX = 8;
export const TAG_H = 18;
// The gap between a dot's centre and its tag.
const GAP_PX = 8;
// A dot's radius for keeping tags off it, a little under the drawn 4.5px.
const DOT_R = 3;

export function tagWidth(text: string): number {
  return Math.ceil(text.length * CHAR_PX + PAD_PX);
}

function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

// Where a tag may sit, in the order tried: level with its dot, then a line above or below.
const SLOTS = [
  { side: "right", dy: 0 },
  { side: "left", dy: 0 },
  { side: "right", dy: -TAG_H + 4 },
  { side: "right", dy: TAG_H - 4 },
  { side: "left", dy: -TAG_H + 4 },
  { side: "left", dy: TAG_H - 4 },
] as const;

/**
 * Places each tag beside its dot (./SLOTS), in the first slot inside the frame (less
 * `inset`) and clear of every tag placed before it, of `keepOut` and of the other dots;
 * drops it when none is. `dots` are the points every tag keeps off, its own included.
 */
export function placeTags(
  requests: readonly TagRequest[],
  frame: { w: number; h: number },
  keepOut: readonly Rect[],
  dots: readonly { x: number; y: number }[] = [],
  inset = 8,
): PlacedTag[] {
  const taken: Rect[] = [...keepOut, ...dots.map((d) => ({ x: d.x - DOT_R, y: d.y - DOT_R, w: 2 * DOT_R, h: 2 * DOT_R }))];
  const placed: PlacedTag[] = [];
  for (const r of requests) {
    const w = tagWidth(r.text);
    for (const slot of SLOTS) {
      const gap = r.gap ?? GAP_PX;
      const box = { x: slot.side === "right" ? r.x + gap : r.x - gap - w, y: r.y - TAG_H / 2 + slot.dy, w, h: TAG_H };
      const inside = box.x >= inset && box.y >= inset && box.x + box.w <= frame.w - inset && box.y + box.h <= frame.h - inset;
      if (!inside || taken.some((t) => overlaps(t, box))) continue;
      taken.push(box);
      placed.push({ ...r, side: slot.side, box });
      break;
    }
  }
  return placed;
}

/**
 * The first of `spots` where a box of `size`, centred on it, sits inside the frame and
 * clear of `keepOut`; null when none does. For a walk zone's tag on its outline.
 */
export function firstClearSpot(
  spots: readonly { x: number; y: number }[],
  size: { w: number; h: number },
  frame: { w: number; h: number },
  keepOut: readonly Rect[],
  inset = 4,
): { x: number; y: number; box: Rect } | null {
  for (const s of spots) {
    const box = { x: s.x - size.w / 2, y: s.y - size.h / 2, w: size.w, h: size.h };
    const inside = box.x >= inset && box.y >= inset && box.x + box.w <= frame.w - inset && box.y + box.h <= frame.h - inset;
    if (inside && !keepOut.some((k) => overlaps(k, box))) return { ...s, box };
  }
  return null;
}
