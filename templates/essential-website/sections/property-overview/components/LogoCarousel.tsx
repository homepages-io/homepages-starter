"use client";

import { bindItems, Slot, type SlotBinding, useEditor } from "@homepages/concrete";
import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";

import { attachCarouselTrackpad } from "@/lib/carousel-trackpad";
import type { PropertyOverview } from "../section";

const LOGO_PAUSE_MS = 2_250;
const LOGO_SLIDE_SECONDS = 0.5;
const LOGO_EASE = [0.4, 0, 0.2, 1] as const;
// A logo enters from one well width (20rem) plus the 2.5rem gap away.
const LOGO_TRAVEL = "22.5rem";
// A stable well fits any logo aspect ratio without clipping or carousel layout shifts.
const LOGO_FRAME_CLASS = "h-[68px] max-h-[68px] w-80 min-w-0 max-w-full";
const LOGO_IMAGE_CLASS = "h-full w-full object-contain object-center lg:object-left";

/**
 * The partner logo rail: one logo at a time, sliding to the next every few seconds once
 * `active`, and on a horizontal trackpad swipe. A single logo stands still.
 */
export function LogoCarousel({
  slot,
  active,
  reduceMotion,
}: {
  slot: SlotBinding<typeof PropertyOverview.schema.slots.partner_logos>;
  active: boolean;
  reduceMotion: boolean;
}): ReactNode {
  const rows = bindItems(slot);
  const logos = rows.filter((row) => row.logo.present && row.logo.value);
  const logoCount = logos.length;
  const animateCarousel = logoCount > 1;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const { inCanvas } = useEditor();
  const carouselRef = useRef<HTMLDivElement>(null);
  const resetAutoplayRef = useRef<() => void>(() => {});

  useLayoutEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const updateViewport = (): void => {
      setIsMobile(!desktop.matches);
    };
    updateViewport();
    desktop.addEventListener("change", updateViewport);
    return () => desktop.removeEventListener("change", updateViewport);
  }, []);

  useEffect(() => {
    // editor-reason: autoplay would move the logo while the gallery is being edited.
    if (!active || reduceMotion || inCanvas || !animateCarousel) {
      setActiveIndex(0);
      return undefined;
    }

    let timer = 0;
    const advance = (): void => {
      setActiveIndex((current) => (current + 1) % logoCount);
      timer = window.setTimeout(advance, LOGO_PAUSE_MS + LOGO_SLIDE_SECONDS * 1_000);
    };
    const reset = (): void => {
      window.clearTimeout(timer);
      timer = window.setTimeout(advance, LOGO_PAUSE_MS);
    };
    resetAutoplayRef.current = reset;
    reset();
    return () => {
      window.clearTimeout(timer);
      resetAutoplayRef.current = () => {};
    };
  }, [active, reduceMotion, inCanvas, logoCount, animateCarousel]);

  // One swipe moves one logo, once it travels 8% of the rail, and restarts the pause.
  useEffect(() => {
    const node = carouselRef.current;
    if (!node || !animateCarousel) return undefined;
    let distance = 0;
    let advanced = false;
    return attachCarouselTrackpad(node, {
      isEnabled: () => active,
      onHorizontal: (deltaX) => {
        if (advanced) return;
        distance += deltaX;
        if (Math.abs(distance) < node.clientWidth * 0.08) return;
        advanced = true;
        const direction = distance > 0 ? 1 : -1;
        setActiveIndex((current) => (current + direction + logoCount) % logoCount);
        resetAutoplayRef.current();
      },
      onGestureEnd: () => {
        distance = 0;
        advanced = false;
      },
    });
  }, [active, animateCarousel, logoCount]);

  const logo = logos[activeIndex] ?? logos[0];

  return (
    <Slot.List
      slot={slot}
      as="div"
      ref={carouselRef}
      className="relative w-full"
      role="group"
      aria-label="Property partners"
      aria-live="off"
    >
      {/* The extra carousel travel belongs inside the selectable collection. */}
      <div className="relative -ml-8 w-[calc(100%+2rem)] pl-8 max-lg:overflow-visible lg:overflow-hidden">
        {rows.filter((row) => row.index !== logo?.index).map((row) => (
          <Slot.Object key={row.index} slot={row} as="div" hidden>
            <Slot.Image slot={row.logo} alt={row.name.value} fit="contain" frame={false} />
          </Slot.Object>
        ))}
        <div className="flex w-full items-center justify-center lg:justify-start">
          <div className={`relative grid grid-cols-1 ${LOGO_FRAME_CLASS}`}>
            {animateCarousel ? (
              <AnimatePresence initial={false} mode="sync">
                {logo ? (
                  <motion.div
                    key={logo.index}
                    className={`col-start-1 row-start-1 ${LOGO_FRAME_CLASS}`}
                    initial={reduceMotion ? false : { x: LOGO_TRAVEL, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={
                      reduceMotion
                        ? { x: 0, opacity: 1 }
                        : {
                            x: isMobile ? `-${LOGO_TRAVEL}` : "-2rem",
                            opacity: 0,
                            transition: {
                              x: { duration: LOGO_SLIDE_SECONDS, ease: LOGO_EASE },
                              opacity: {
                                duration: LOGO_SLIDE_SECONDS * (isMobile ? 1 : 0.6),
                                ease: isMobile ? LOGO_EASE : "easeOut",
                              },
                            },
                          }
                    }
                    transition={
                      reduceMotion ? { duration: 0 } : { duration: LOGO_SLIDE_SECONDS, ease: LOGO_EASE }
                    }
                  >
                    <Slot.Object slot={logo} as="div" className={`block ${LOGO_FRAME_CLASS}`}>
                      <Slot.Image
                        slot={logo.logo}
                        alt={logo.name.value}
                        fit="contain"
                        frame={false}
                        sizes="20rem"
                        className={LOGO_IMAGE_CLASS}
                      />
                    </Slot.Object>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            ) : logo ? (
              <div className={LOGO_FRAME_CLASS}>
                <Slot.Object slot={logo} as="div" className={`block ${LOGO_FRAME_CLASS}`}>
                  <Slot.Image
                    slot={logo.logo}
                    alt={logo.name.value}
                    fit="contain"
                    frame={false}
                    sizes="20rem"
                    className={LOGO_IMAGE_CLASS}
                  />
                </Slot.Object>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </Slot.List>
  );
}
