"use client";

// The closing band as one island: every label and slot text in it reveals on one shared
// phase, and the address marquee runs only once that phase has the band in view.

import { type IslandEditor, Slot, type SlotBindingMap } from "@homepages/concrete";
import { useReducedMotion } from "motion/react";
import { type ReactNode, useRef } from "react";

import { AnimatedWords } from "@/components/AnimatedWords";
import { useRevealPhase } from "@/lib/reveal-phase";
import { AddressAndSocial } from "./components/AddressAndSocial";
import { AddressMarquee } from "./components/AddressMarquee";
import { AnimatedChromeText } from "./components/AnimatedChromeText";
import { ContactDetails } from "./components/ContactDetails";
import { LeadForm } from "./components/LeadForm";
import { ListingRepresentation } from "./components/ListingRepresentation";
import { PoweredBy } from "./components/PoweredBy";
import type { Footer } from "./section";

export const editor = { live: true } satisfies IslandEditor;

type FooterBindings = SlotBindingMap<typeof Footer.schema>;

const DISCLAIMER =
  "Floor plans, renders, and imagery are for marketing purposes and are to be used as a guide only. All dimensions are approximate. Window placement, balcony configuration, closet sizes, finishes, unit features, and specifications may vary slightly. Prices, availability, and design details are subject to change without notice.";

function Divider({ className = "" }: { className?: string }): ReactNode {
  return (
    <div
      aria-hidden="true"
      className={`relative h-px w-full bg-background/10 bp1440:h-0 bp1440:bg-transparent bp1440:after:absolute bp1440:after:inset-x-0 bp1440:after:top-0 bp1440:after:h-px bp1440:after:bg-background/10 bp1440:after:content-[''] ${className}`}
    />
  );
}

export default function FooterMotion({ bindings, privacyPolicyHref, sectionId }: {
  bindings: FooterBindings;
  privacyPolicyHref: string | undefined;
  sectionId: string;
}): ReactNode {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion() === true;
  const phase = useRevealPhase(rootRef, reduceMotion);
  const heading = bindings.heading;

  return (
    <div ref={rootRef} className="flex w-full flex-col items-start">
      <div className="flex w-full flex-col gap-8 px-3 pb-8 pt-12 bp390:px-4 bp390:pb-12 md:px-5 lg:gap-12 lg:px-4 lg:pb-12 lg:pt-20 bp1440:gap-16 bp1440:!px-5 bp1440:pb-16 bp1440:pt-[6.25rem] bp1920:mx-auto bp1920:max-w-[95rem] bp1920:!px-0 bp1920:pt-[9.375rem]">
        <div className="flex w-full flex-col gap-8 lg:grid lg:grid-cols-[clamp(27rem,calc(50vw-5rem),35rem)_clamp(30.1875rem,calc(55.078125vw-5.0625rem),39rem)] lg:grid-rows-[auto_auto_1fr] lg:justify-between lg:gap-x-0 lg:gap-y-8 bp1440:grid-cols-[1fr_47.0625rem] bp1440:gap-x-12 bp1920:gap-x-[6.25rem]">
          <Slot.Object slot={heading} as="div" className="w-full text-title font-medium leading-[1.2] tracking-[-0.0175rem] lg:col-start-1 lg:row-start-1 lg:text-[2.5rem] lg:tracking-[-0.025rem] bp1280:!max-w-[85%] bp1440:!text-[4.5rem] bp1440:!leading-[1.06] bp1440:!tracking-[-0.045rem] bp1920:!max-w-none">
            <Slot.Text slot={heading.section_title} as="h2" hidden={!heading.section_title.present} className="w-fit max-w-full bp1920:inline">
              <AnimatedWords value={heading.section_title.value} phase={phase} reduceMotion={reduceMotion} />
            </Slot.Text>
            {heading.section_title.present && heading.subtitle.present ? " " : null}
            <Slot.Text slot={heading.subtitle} as="p" hidden={!heading.subtitle.present} className="w-fit max-w-full text-muted bp1920:inline">
              <AnimatedWords value={heading.subtitle.value} phase={phase} reduceMotion={reduceMotion} />
            </Slot.Text>
          </Slot.Object>
          <LeadForm unitOptions={bindings.unit_options} phase={phase} reduceMotion={reduceMotion} sectionId={sectionId} />
          <ContactDetails details={bindings.contact_details} phase={phase} reduceMotion={reduceMotion} />
          <Divider className="lg:hidden" />
          <ListingRepresentation representation={bindings.listing_representation} phase={phase} reduceMotion={reduceMotion} />
        </div>
        <Divider />
        <div className="flex w-full flex-col gap-8 lg:grid lg:grid-cols-[27rem_clamp(30.1875rem,calc(55.859375vw-5.5625rem),39.125rem)] lg:items-stretch lg:justify-between lg:gap-0 bp1440:grid-cols-[34.7486875rem_auto] bp1920:grid-cols-[42.5434375rem_auto]">
          <AddressAndSocial
            propertyAddress={bindings.property_address}
            socialProfiles={bindings.social_profiles}
            privacyPolicyHref={privacyPolicyHref}
            phase={phase}
            reduceMotion={reduceMotion}
          />
          <AnimatedChromeText
            as="p"
            value={DISCLAIMER}
            phase={phase}
            reduceMotion={reduceMotion}
            className="w-full text-[0.75rem] leading-[1.4] tracking-[-0.0075rem] text-background/30 lg:col-start-1 lg:row-start-1 lg:text-small lg:tracking-normal"
          />
        </div>
        <Divider />
        <PoweredBy phase={phase} reduceMotion={reduceMotion} />
      </div>
      <AddressMarquee address={bindings.property_address} playing={!reduceMotion && phase !== "hidden"} />
    </div>
  );
}
