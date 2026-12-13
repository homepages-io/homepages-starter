import { type FieldBinding, Slot, type SlotBindingMap, type UrlSlotDef } from "@homepages/concrete";
import type { ReactNode } from "react";

import type { RevealPhase } from "@/lib/reveal-phase";
import pinIcon from "../assets/pin.svg";
import { addressLines } from "../lib/address-lines";
import type { Footer } from "../section";
import { AddressLines } from "./AddressLines";
import { AnimatedChromeText } from "./AnimatedChromeText";

type FooterBindings = SlotBindingMap<typeof Footer.schema>;

/** A profile link drawn as its glyph (./styles.css masks); an absent one stays marked, unseen, for the editor. */
function SocialLink({ slot, iconClassName, label }: {
  slot: FieldBinding<UrlSlotDef>;
  iconClassName: string;
  label: string;
}): ReactNode {
  if (!slot.present) {
    return (
      <Slot.Url slot={slot} as="span" className="sr-only">
        {label}
      </Slot.Url>
    );
  }

  return (
    <Slot.Url
      slot={slot}
      as="a"
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className="grid size-8 place-items-center rounded-control hover:bg-background/10 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-muted"
    >
      <span aria-hidden="true" className={`footer-social-icon ${iconClassName}`} />
    </Slot.Url>
  );
}

/** The property address, the social row and the privacy link, under the band's divider. */
export function AddressAndSocial({ propertyAddress, socialProfiles, privacyPolicyHref, phase, reduceMotion }: {
  propertyAddress: FooterBindings["property_address"];
  socialProfiles: FooterBindings["social_profiles"];
  privacyPolicyHref: string | undefined;
  phase: RevealPhase;
  reduceMotion: boolean;
}): ReactNode {
  const hasSocial = socialProfiles.instagram_url.present
    || socialProfiles.facebook_url.present
    || socialProfiles.linkedin_url.present
    || socialProfiles.pinterest_url.present;

  return (
    <div className="flex w-full flex-col gap-5 lg:col-start-2 lg:row-start-1 lg:grid lg:h-full max-bp1440:lg:grid-cols-[12.5rem_12.5rem] max-bp1440:lg:grid-rows-[auto_1fr] lg:gap-x-[clamp(2rem,calc(15.625vw-8rem),4.5rem)] lg:gap-y-0 bp1440:flex bp1440:h-auto bp1440:flex-row bp1440:items-start bp1440:gap-8">
      <div hidden={!propertyAddress.present} className="flex w-full flex-col gap-3 lg:col-start-1 lg:row-start-1 bp1440:w-[15.625rem]">
        <AnimatedChromeText
          as="p"
          value="Address"
          phase={phase}
          reduceMotion={reduceMotion}
          className="w-full text-small leading-[1.4] text-muted"
        />
        <div className="flex w-full items-start gap-2">
          <img src={pinIcon} alt="" aria-hidden="true" className="size-5 shrink-0" />
          <Slot.Address slot={propertyAddress} as="p" className="min-w-0 w-fit max-w-full text-small leading-[1.4] text-background">
            {(place) => <AddressLines lines={addressLines(place)} phase={phase} reduceMotion={reduceMotion} />}
          </Slot.Address>
        </div>
      </div>

      <Slot.Object
        slot={socialProfiles}
        as="div"
        hidden={!hasSocial}
        className="flex w-full flex-col gap-3 lg:col-start-2 lg:row-start-1 bp1440:w-[15.625rem]"
      >
        <AnimatedChromeText
          as="p"
          value="Social"
          phase={phase}
          reduceMotion={reduceMotion}
          className="w-full text-small leading-[1.4] text-muted"
        />
        <div className="flex h-8 items-center gap-3">
          <SocialLink slot={socialProfiles.instagram_url} iconClassName="footer-social-icon--instagram" label="Instagram" />
          <SocialLink slot={socialProfiles.facebook_url} iconClassName="footer-social-icon--facebook" label="Facebook" />
          <SocialLink slot={socialProfiles.linkedin_url} iconClassName="footer-social-icon--linkedin" label="LinkedIn" />
          <SocialLink slot={socialProfiles.pinterest_url} iconClassName="footer-social-icon--pinterest" label="Pinterest" />
        </div>
      </Slot.Object>

      {privacyPolicyHref ? (
        <a
          href={privacyPolicyHref}
          className="rounded-control text-small leading-[1.4] text-muted transition-colors hover:text-background focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-muted max-bp1440:lg:col-start-1 max-bp1440:lg:row-start-2 lg:self-end bp1440:ml-[6.125rem] bp1440:self-start"
        >
          <AnimatedChromeText as="span" value="Privacy Policy" phase={phase} reduceMotion={reduceMotion} />
        </a>
      ) : null}
    </div>
  );
}
