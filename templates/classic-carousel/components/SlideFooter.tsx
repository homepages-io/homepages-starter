import { Slot, type SlotBinding, type TextSlot } from "@homepages/concrete";
import type { ReactNode } from "react";

type Props = {
  /** The slide's running label, fixed chrome like the page label it echoes. */
  label: string;
  /** The right-hand line: the brokerage, or on the agent slide the agent's name. */
  brand: SlotBinding<TextSlot>;
  /** False where `brand` repeats a slot the slide already prints and selects. */
  selectable?: boolean;
  tone?: "light" | "dark";
};

// The footer band every slide closes on: its label, then the brand line. Every slide caps
// the brand at 51, the most its line holds beside the longest label, "Neighborhood": it is
// one fact, printed on every slide.
export function SlideFooter({ label, brand, selectable = true, tone = "light" }: Props): ReactNode {
  return (
    <div className={`${tone === "dark" ? "relative z-[2]" : ""} flex items-end justify-between px-gutter pb-[52px] pt-[36px]`.trim()}>
      <div className={`text-label font-medium uppercase tracking-[2.2px] ${tone === "dark" ? "text-ground-dim" : "text-grey"}`}>{label}</div>
      <Slot.Text slot={brand} as="div" selectable={selectable} className="text-brand font-bold uppercase tracking-[1.6px]" />
    </div>
  );
}
