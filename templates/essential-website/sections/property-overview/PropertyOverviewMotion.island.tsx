"use client";

// The overview band's reveal on view: the paragraph line by line, then the two links once
// its last line lands, and the partner logo rail, which starts turning once revealed.

import type { IslandEditor, SlotBindingMap } from "@homepages/concrete";
import { bindItems, useEditor } from "@homepages/concrete";
import { motion, useReducedMotion } from "motion/react";
import { type ReactNode, useRef, useState } from "react";

import locationIcon from "@/assets/location.svg";
import { ArrowLoop } from "@/components/ArrowLoop";
import { BUTTON_STAGGER_SECONDS, getButtonDelay, LINE_FADE_SECONDS } from "@/lib/motion-timeline";
import { type RevealPhase, useRevealPhase } from "@/lib/reveal-phase";
import arrowRightIcon from "./assets/arrow-right.svg";
import { LogoCarousel } from "./components/LogoCarousel";
import { OverviewCopy } from "./components/OverviewCopy";
import type { PropertyOverview } from "./section";

export const editor = { live: true } satisfies IslandEditor;

type PropertyOverviewBindings = SlotBindingMap<typeof PropertyOverview.schema>;

export default function PropertyOverviewMotion({
  bindings,
  neighborhoodHref,
  amenitiesHref,
}: {
  bindings: PropertyOverviewBindings;
  neighborhoodHref: string | undefined;
  amenitiesHref: string | undefined;
}): ReactNode {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion() === true;
  const phase = useRevealPhase(rootRef, reduceMotion);
  const [copyLineCount, setCopyLineCount] = useState(1);
  const { inCanvas } = useEditor();
  const hasLogos = bindItems(bindings.partner_logos).some((row) => row.logo.present);
  const copyPresent = bindings.overview_copy.description_darker.present || bindings.overview_copy.description_lighter.present;

  return (
    <div
      ref={rootRef}
      className="flex w-full flex-col gap-8 bp390:gap-12 lg:flex-row lg:items-end lg:gap-8 bp1440:justify-between bp1440:gap-5"
    >
      <div className="flex w-full flex-col gap-6 lg:order-2 lg:w-[calc(59.765625vw+2.1875rem)] lg:max-w-[50rem] lg:shrink-0 bp1440:w-[55.125rem] bp1440:max-w-[55.125rem] bp1440:gap-12">
        <OverviewCopy
          copy={bindings.overview_copy}
          phase={phase}
          reduceMotion={reduceMotion}
          onLineCountChange={setCopyLineCount}
        />
        {neighborhoodHref || amenitiesHref ? (
          <div className="flex w-full flex-col gap-2 lg:w-fit lg:self-start lg:flex-row lg:items-center lg:gap-8">
            {neighborhoodHref ? (
              <AnimatedCta
                index={0}
                href={neighborhoodHref}
                phase={phase}
                reduceMotion={reduceMotion}
                copyPresent={copyPresent}
                lineCount={copyLineCount}
                className="bg-ink text-background transition-colors hover:bg-ink/80 focus-visible:outline-ink bp390:gap-2 bp390:px-6 lg:w-fit lg:px-6 lg:leading-none bp1440:h-12 bp1440:gap-3 bp1440:px-6 bp1440:text-base bp1440:leading-none"
              >
                <img
                  src={locationIcon}
                  alt=""
                  aria-hidden="true"
                  className="block size-6 shrink-0 brightness-0 invert"
                />
                <span className="leading-none">Get to know the neighborhood</span>
              </AnimatedCta>
            ) : null}
            {amenitiesHref ? (
              <AnimatedCta
                index={1}
                href={amenitiesHref}
                phase={phase}
                reduceMotion={reduceMotion}
                copyPresent={copyPresent}
                lineCount={copyLineCount}
                className="group bg-divider text-ink transition-colors hover:bg-beige-2 focus-visible:outline-muted bp390:px-6 lg:h-auto lg:w-fit lg:gap-2 lg:bg-transparent lg:p-0 lg:hover:bg-transparent bp1440:text-base"
              >
                <span>See amenities</span>
                <ArrowLoop src={arrowRightIcon} className="hidden size-6 lg:block" />
              </AnimatedCta>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* editor-reason: retain the empty logo target so the author can add an image after clearing the collection. */}
      <div hidden={!hasLogos && !inCanvas} className="flex w-full flex-col items-center gap-4 lg:order-1 lg:min-w-0 lg:flex-1 lg:items-start lg:gap-6 bp1440:w-[31.125rem] bp1440:flex-none">
        {hasLogos ? <p className="text-small leading-[1.4] text-ink/40">Presented by:</p> : null}
        <LogoCarousel slot={bindings.partner_logos} active={phase !== "hidden"} reduceMotion={reduceMotion} />
      </div>
    </div>
  );
}

// A link revealed after the paragraph's last line (or at once, staggered, with no paragraph).
function AnimatedCta({
  index,
  href,
  phase,
  reduceMotion,
  copyPresent,
  lineCount,
  className,
  children,
}: {
  index: number;
  href: string;
  phase: RevealPhase;
  reduceMotion: boolean;
  copyPresent: boolean;
  lineCount: number;
  className: string;
  children: ReactNode;
}): ReactNode {
  const shown = phase !== "hidden";
  const animatingIn = phase === "shown" && !reduceMotion;

  return (
    <motion.a
      href={href}
      initial={false}
      animate={{ opacity: shown ? 1 : 0, y: shown ? 0 : 8 }}
      transition={
        animatingIn
          ? {
              duration: LINE_FADE_SECONDS,
              delay: copyPresent ? getButtonDelay(index, lineCount) : index * BUTTON_STAGGER_SECONDS,
              ease: "easeOut",
            }
          : { duration: 0 }
      }
      className={`flex h-11 w-full cursor-pointer items-center justify-center gap-3 rounded-control px-6 py-1 text-small font-medium leading-none no-underline focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 max-lg:leading-normal ${className}`}
    >
      {children}
    </motion.a>
  );
}
