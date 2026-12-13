import { Slot, type SlotBinding, type TextSlot } from "@homepages/concrete";
import type { ReactNode } from "react";

type Props = {
  /** The street wordmark (`bandName` in lib/wordmark.ts). */
  name: SlotBinding<TextSlot>;
  /** The city beside it, in the band's second colour. */
  city: SlotBinding<TextSlot>;
  /** `dark` for a slide on ink (the tour and the close), lifted over a backdrop. */
  tone?: "light" | "dark";
  /** The band's own ground, where it differs from its slide's. */
  className?: string;
};

// The header band every slide opens on. Each slide declares the band's two slots itself,
// since a page places one section; all ten derive them from the same address fact, and all
// ten cap them at 35 and 22, together the most the band's one line holds.
export function SlideHeader({ name, city, tone = "light", className = "" }: Props): ReactNode {
  return (
    <h1 className={`${tone === "dark" ? "relative z-[2]" : ""} px-gutter pt-[52px] text-head font-medium leading-tight tracking-[-0.8px] ${className}`.trim()}>
      <Slot.Text slot={name} as="span" />{" "}
      <Slot.Text slot={city} as="span" className={tone === "dark" ? "text-ground-muted" : "text-beige-1"} />
    </h1>
  );
}
