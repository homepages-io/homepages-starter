import { Slot, type SlotBindingMap } from "@homepages/concrete";
import type { ReactNode } from "react";

import type { RevealPhase } from "@/lib/reveal-phase";
import emailIcon from "../assets/email.svg";
import phoneIcon from "../assets/phone.svg";
import pinIcon from "../assets/pin.svg";
import { addressLines } from "../lib/address-lines";
import { splitAfterAt } from "../lib/email-break";
import type { Footer } from "../section";
import { AddressLines } from "./AddressLines";
import { AnimatedChromeText } from "./AnimatedChromeText";

type Details = SlotBindingMap<typeof Footer.schema>["contact_details"];

// `Slot.Phone` / `Slot.Email` drop the `href` on a blank value and stay marked, so an
// absent line is kept as `sr-only` rather than unmounted.
const CONTACT_LINK_CLASS =
  "flex items-center gap-2 rounded-control text-small leading-[1.4] text-background hover:text-background/80 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-muted";

// An email offers one break, after its "@" (`lib/email-break.ts`); `overflow-wrap:anywhere`
// is the last guard for a half still wider than the column.
function ContactLineContent({ icon, value, breakAfterAt = false }: {
  icon: string;
  value: string;
  breakAfterAt?: boolean;
}): ReactNode {
  const halves = breakAfterAt ? splitAfterAt(value) : null;
  return (
    <>
      <img src={icon} alt="" aria-hidden="true" className="size-[1.125rem] shrink-0" />
      <span className="min-w-0 [overflow-wrap:anywhere]">
        {halves ? (
          <>
            {halves[0]}
            <wbr />
            {halves[1]}
          </>
        ) : (
          value
        )}
      </span>
    </>
  );
}

/** "Contact us" (phone, email) and "Visit us" (the office address), each hidden when empty. */
export function ContactDetails({ details, phase, reduceMotion }: {
  details: Details;
  phase: RevealPhase;
  reduceMotion: boolean;
}): ReactNode {
  const hasContact = details.contact_phone.present || details.contact_email.present;

  return (
    <Slot.Object slot={details} as="div" className="flex w-full flex-col gap-5 lg:col-start-1 lg:row-start-2 lg:flex-row lg:gap-8">
      <div hidden={!hasContact} className="flex w-full flex-col gap-3 lg:w-[12.5rem] lg:gap-3 bp1440:w-[15.625rem]">
        <AnimatedChromeText
          as="p"
          value="Contact us"
          phase={phase}
          reduceMotion={reduceMotion}
          className="w-full text-small leading-[1.4] text-muted"
        />
        {/* At lg the lines may run 1.5rem into the 2rem gap before "Visit us" (as the
            design's email did at bp1440), so an email wraps only past that. */}
        <div className="flex w-full flex-col gap-1 lg:w-[calc(100%+1.5rem)]">
          <Slot.Phone
            slot={details.contact_phone}
            className={details.contact_phone.present ? CONTACT_LINK_CLASS : "sr-only"}
            format={(value) => <ContactLineContent icon={phoneIcon} value={value} />}
          />
          <Slot.Email
            slot={details.contact_email}
            className={details.contact_email.present ? CONTACT_LINK_CLASS : "sr-only"}
            format={(value) => <ContactLineContent icon={emailIcon} value={value} breakAfterAt />}
          />
        </div>
      </div>

      <div hidden={!details.contact_address.present} className="flex w-full flex-col gap-2 lg:w-[12.5rem] lg:gap-3 bp1440:w-[15.625rem]">
        <AnimatedChromeText
          as="p"
          value="Visit us"
          phase={phase}
          reduceMotion={reduceMotion}
          className="w-full text-small leading-[1.4] text-muted"
        />
        <div className="flex w-full items-start gap-2">
          <img src={pinIcon} alt="" aria-hidden="true" className="size-5 shrink-0" />
          <Slot.Address slot={details.contact_address} as="p" className="min-w-0 text-small leading-[1.4] text-background">
            {(place) => <AddressLines lines={addressLines(place)} phase={phase} reduceMotion={reduceMotion} />}
          </Slot.Address>
        </div>
      </div>
    </Slot.Object>
  );
}
