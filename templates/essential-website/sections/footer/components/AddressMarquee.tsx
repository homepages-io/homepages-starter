import { Slot, type SlotBindingMap } from "@homepages/concrete";
import type { ReactNode } from "react";

import { addressLine } from "../lib/address-lines";
import type { Footer } from "../section";

type PropertyAddress = SlotBindingMap<typeof Footer.schema>["property_address"];

/**
 * The property address running across the band's foot. The track holds the line four
 * times and ./styles.css slides it by half, so the loop is seamless; only the first half
 * is the slot's element, the second is `aria-hidden`.
 */
export function AddressMarquee({ address, playing }: { address: PropertyAddress; playing: boolean }): ReactNode {
  const text = addressLine(address.value ?? null);

  return (
    <div className="w-full bg-background/[0.04]">
      <div className="flex h-22 w-full flex-col items-start justify-center md:h-30 lg:h-auto lg:py-6">
        <div hidden={!address.present} className="h-16 w-full overflow-hidden md:h-[5.625rem] lg:h-19 bp1440:h-[9.3125rem]">
          <div
            data-play={playing ? "running" : "paused"}
            className="footer-address-marquee flex w-max items-center whitespace-nowrap text-[3.75rem] font-medium leading-[1.2] tracking-[-0.0375rem] text-background/10 md:text-[5rem] md:tracking-[-0.05rem] bp1440:!text-[8.125rem] bp1440:!tracking-[-0.08125rem]"
          >
            <Slot.Address slot={address} as="span" selectable={false}>
              {() => (
                <>
                  {text} · {text} ·{" "}
                </>
              )}
            </Slot.Address>
            <span aria-hidden="true">
              {text} · {text} ·{" "}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
