"use client";

// The hero's motion: the headline and CTA entrance, the highlights rail, and the parallax
// photo. Published-only; the canvas shows the settled frame.

import { type IslandEditor, Slot, type SlotBindingMap } from "@homepages/concrete";
import { motion, useReducedMotion } from "motion/react";
import { type ReactNode, type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";

import locationIcon from "@/assets/location.svg";
import { ArrowLoop } from "@/components/ArrowLoop";
import { getButtonDelay, LINE_FADE_SECONDS } from "@/lib/motion-timeline";
import type { RevealPhase } from "@/lib/reveal-phase";
import bathIcon from "./assets/bath.svg";
import bedIcon from "./assets/bed.svg";
import heroCtaArrowRightIcon from "./assets/hero-cta-arrow-right.svg";
import priceIcon from "./assets/price.svg";
import residencesIcon from "./assets/residences.svg";
import sqftIcon from "./assets/sqft.svg";
import { AnimatedHeadline } from "./components/AnimatedHeadline";
import { HeroParallax } from "./components/HeroParallax";
import { placeHighlightTiles, type TilePlacement } from "./lib/highlight-tiles";
import { shortRoomLabel } from "./lib/unit-summary";
import type { Hero } from "./section";

export const editor = { live: false } satisfies IslandEditor;

type HeroBindings = SlotBindingMap<typeof Hero.schema>;

const CTA_CLASS =
  "group flex max-bp1440:h-11 w-full cursor-pointer items-center justify-center rounded-control bg-ink px-6 py-1 max-bp1440:text-small font-medium leading-none tracking-normal text-background no-underline transition-colors hover:bg-ink/80 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink lg:inline-flex lg:w-fit lg:align-baseline bp1440:!h-12 bp1440:!text-base bp1440:leading-none";

const HIGHLIGHT_TEXT =
  "text-[0.8125rem] leading-[1.4] max-[22.5rem]:text-xs bp390:text-small lg:text-base";

const HERO_RAIL =
  "w-full bp1920:ml-[max(0px,calc((100vw-95rem)/2-1.25rem))] bp1920:max-w-[95rem]";

/**
 * The hero's reveal. Unlike @/lib/reveal-phase's `useRevealPhase`, which leaves a section
 * already on screen static, the hero plays its entrance on mount: hidden, then shown on the
 * next frame. Reduced motion stays static.
 */
function useEntrancePhase(ref: RefObject<HTMLElement | null>, reduceMotion: boolean): RevealPhase {
  const [phase, setPhase] = useState<RevealPhase>("static");

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (reduceMotion) {
      setPhase("static");
      return;
    }
    setPhase("hidden");
    if (node.getBoundingClientRect().top >= window.innerHeight * 0.9) return;
    const frame = window.requestAnimationFrame(() => setPhase("shown"));
    return () => window.cancelAnimationFrame(frame);
  }, [reduceMotion, ref]);

  useEffect(() => {
    const node = ref.current;
    if (!node || phase !== "hidden") return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setPhase("shown");
        observer.disconnect();
      },
      { rootMargin: "-10% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [phase, ref]);

  return phase;
}

/**
 * One stat of the highlights row. Below `lg`: equal thirds, the icon over one unbroken
 * line, so every tile reads the same height whatever its text. The narrowest phones
 * (under 360px) trim the padding and type a step so the line still fits whole. From
 * `lg`: icon and text side by side on the single bar. `placement` says where the tile
 * draws (`./lib/highlight-tiles`).
 */
function HighlightItem({
  icon,
  slot,
  placement,
}: {
  icon: string;
  slot: HeroBindings["highlights"]["beds"];
  placement: TilePlacement;
}): ReactNode {
  const shortLabel = slot.present && slot.value ? shortRoomLabel(slot.value) : null;
  return (
    <div
      hidden={placement === "none"}
      className={`flex min-w-0 grow basis-0 flex-col items-start gap-1.5 bg-surface px-2.5 py-3 max-[22.5rem]:px-1.5 lg:grow-0 lg:basis-auto lg:flex-row lg:items-center lg:gap-2 lg:bg-transparent lg:p-0 ${placement === "desktop" ? "max-lg:hidden" : ""}`}
    >
      <img src={icon} alt="" aria-hidden="true" className="size-5 shrink-0 lg:size-6" />
      {shortLabel === null ? (
        <p className={`max-w-full truncate whitespace-nowrap lg:overflow-visible ${HIGHLIGHT_TEXT}`}>
          <Slot.Text slot={slot} as="span" />
        </p>
      ) : (
        // The full label while it fits the tile, else the short one ("Beds"): an empty,
        // line-tall first item holds line one, so a full label wider than the tile wraps
        // onto the clipped second line and uncovers the short label set beneath it. Once
        // the page runs, one tile that cannot fit shortens them all (`useRoomLabelsFit`).
        <p data-room-label="" className={`relative flex h-[1lh] max-w-full flex-wrap overflow-hidden ${HIGHLIGHT_TEXT}`}>
          <span aria-hidden="true" className="absolute inset-x-0 top-0 truncate whitespace-nowrap lg:hidden">
            {shortLabel}
          </span>
          <span aria-hidden="true" className="h-[1lh] w-0" />
          <Slot.Text
            slot={slot}
            as="span"
            className="relative whitespace-nowrap bg-surface max-lg:group-data-[short-rooms]/stats:invisible lg:bg-transparent"
          />
        </p>
      )}
    </div>
  );
}

/**
 * Whether every room label on the stats row shows in full: false once one full label has
 * wrapped off its tile's line, so the row reads "Beds" and "Baths" together rather than
 * one of each. Re-measured as the tiles resize (a font swap, a rotation).
 */
function useRoomLabelsFit(rowRef: RefObject<HTMLElement | null>): boolean {
  const [fit, setFit] = useState(true);

  useLayoutEffect(() => {
    const row = rowRef.current;
    if (!row) return undefined;
    const labels = Array.from(row.querySelectorAll<HTMLElement>("[data-room-label]"));
    const measure = () => {
      // A hidden tile has no offsetParent; a wrapped full label sits below line one.
      setFit(!labels.some((label) => label.offsetParent !== null && (label.lastElementChild as HTMLElement | null)?.offsetTop !== 0));
    };
    measure();
    const observer = new ResizeObserver(measure);
    for (const label of labels) {
      observer.observe(label);
      if (label.lastElementChild) observer.observe(label.lastElementChild);
    }
    return () => observer.disconnect();
  }, [rowRef]);

  return fit;
}

/** The CTA to the units list, faded in after the headline's last line (at once with no headline). */
function AnimatedHeroCta({ label, phase, reduceMotion, copyPresent, lineCount, href }: {
  label: HeroBindings["units_cta"];
  phase: RevealPhase;
  reduceMotion: boolean;
  copyPresent: boolean;
  lineCount: number;
  href: string;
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
          ? { duration: LINE_FADE_SECONDS, delay: copyPresent ? getButtonDelay(0, lineCount) : 0, ease: "easeOut" }
          : { duration: 0 }
      }
      className={CTA_CLASS}
    >
      <span aria-hidden="true" className="hidden h-full w-0 overflow-hidden lg:inline-block" />
      <span className="inline-flex items-center gap-3">
        <Slot.Text slot={label} as="span" />
        <ArrowLoop src={heroCtaArrowRightIcon} />
      </span>
    </motion.a>
  );
}

// From `lg` the headline is inline and the CTA follows its last word on the same line.
function HeroCopy({ bindings, phase, reduceMotion, lineCount, onLineCountChange, unitsHref }: {
  bindings: Pick<HeroBindings, "address_line" | "headline" | "units_cta">;
  phase: RevealPhase;
  reduceMotion: boolean;
  lineCount: number;
  onLineCountChange: (lineCount: number) => void;
  unitsHref: string | undefined;
}): ReactNode {
  return (
    <div
      className={`${HERO_RAIL} flex w-full flex-col gap-4.5 lg:block lg:w-[55.125rem] lg:text-[3.375rem] lg:leading-[1.06] lg:tracking-[-0.045rem] bp1440:w-[65.0625rem] bp1440:text-[4.5rem] bp1440:leading-[1.06] bp1440:tracking-[-0.045rem]`}
    >
      <div className="flex w-full flex-col gap-2 lg:contents">
        <p
          hidden={!bindings.address_line.present}
          className="flex w-full min-w-0 items-center gap-2 overflow-hidden text-small leading-[1.4] lg:hidden"
        >
          <img src={locationIcon} alt="" aria-hidden="true" className="size-6 shrink-0" />
          <Slot.Text slot={bindings.address_line} as="span" className="min-w-0 truncate" />
        </p>
        <AnimatedHeadline
          binding={bindings.headline}
          phase={phase}
          reduceMotion={reduceMotion}
          onLineCountChange={onLineCountChange}
        />
      </div>
      <span aria-hidden="true" className="hidden lg:inline">{" "}</span>
      {unitsHref ? (
        <AnimatedHeroCta
          label={bindings.units_cta}
          phase={phase}
          reduceMotion={reduceMotion}
          copyPresent={bindings.headline.present}
          lineCount={lineCount}
          href={unitsHref}
        />
      ) : null}
    </div>
  );
}

export default function HeroMotion({ bindings, unitsHref }: {
  bindings: HeroBindings;
  unitsHref: string | undefined;
}): ReactNode {
  const { highlights } = bindings;
  const tiles = placeHighlightTiles({
    residences: highlights.residences.present,
    beds: highlights.beds.present,
    baths: highlights.baths.present,
    price: highlights.price.present,
    sqft: highlights.sqft.present,
  });
  const hasHighlights = Object.values(tiles).some((placement) => placement !== "none");
  const statsRef = useRef<HTMLDivElement>(null);
  const roomLabelsFit = useRoomLabelsFit(statsRef);
  const rootRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion() === true;
  const phase = useEntrancePhase(rootRef, reduceMotion);
  const [headlineLineCount, setHeadlineLineCount] = useState(1);

  return (
    <div ref={rootRef} className="relative flex w-full flex-col gap-8 lg:gap-16 bp1440:!gap-[4.5rem]">
      <HeroCopy
        bindings={bindings}
        phase={phase}
        reduceMotion={reduceMotion}
        lineCount={headlineLineCount}
        onLineCountChange={setHeadlineLineCount}
        unitsHref={unitsHref}
      />
      <div className="flex w-full flex-col gap-2 bp390:gap-3 lg:gap-3">
        <div hidden={!hasHighlights && !bindings.address_line.present} className="lg:w-full lg:bg-surface">
          <div
            ref={statsRef}
            data-short-rooms={roomLabelsFit ? undefined : ""}
            className={`${HERO_RAIL} group/stats flex flex-col gap-2 bp390:gap-3 lg:flex-row lg:items-center lg:justify-between lg:h-[3.375rem] lg:px-4 max-bp1440:lg:gap-8 bp1440:!px-0 bp1440:!h-14`}
          >
            <Slot.Object
              slot={highlights}
              as="div"
              hidden={!hasHighlights}
              className="flex w-full gap-1.5 bp390:gap-3 lg:w-auto lg:items-center lg:gap-8 bp1440:gap-8 bp1440:!px-5 bp1920:!px-0"
            >
              <HighlightItem icon={residencesIcon} slot={highlights.residences} placement={tiles.residences} />
              <HighlightItem icon={bedIcon} slot={highlights.beds} placement={tiles.beds} />
              <HighlightItem icon={bathIcon} slot={highlights.baths} placement={tiles.baths} />
              <HighlightItem icon={sqftIcon} slot={highlights.sqft} placement={tiles.sqft} />
              <HighlightItem icon={priceIcon} slot={highlights.price} placement={tiles.price} />
            </Slot.Object>
            <p
              hidden={!bindings.address_line.present}
              className="hidden w-full max-w-full min-w-0 items-center gap-2 overflow-hidden text-base leading-[1.4] lg:flex lg:w-auto lg:shrink lg:whitespace-nowrap bp1440:!px-5 bp1920:!px-0"
            >
              <img src={locationIcon} alt="" aria-hidden="true" className="size-6 shrink-0" />
              <Slot.Text slot={bindings.address_line} as="span" className="min-w-0 truncate" />
            </p>
          </div>
        </div>
        <HeroParallax slot={bindings.hero_image} />
      </div>
    </div>
  );
}
