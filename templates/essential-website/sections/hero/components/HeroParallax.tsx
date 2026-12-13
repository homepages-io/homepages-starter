"use client";

import { Slot, type SlotBindingMap } from "@homepages/concrete";
import { motion, type MotionStyle, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { type ReactNode, useLayoutEffect, useRef } from "react";

import { MediaPlaceholder, PhotosGlyph } from "@/components/MediaPlaceholder";
import type { Hero } from "../section";

type HeroImage = SlotBindingMap<typeof Hero.schema>["hero_image"];

/** How far the image travels over one pass of the frame through the viewport, as a share of its 115%-tall box. */
const PARALLAX_TRAVEL = 0.16;

/**
 * The hero photo with scroll parallax. Only the inner `<img>` moves (./styles.css), so the
 * editor's selection frame, which `Slot.Image` owns, stays on the visible crop.
 */
export function HeroParallax({ slot }: { slot: HeroImage }): ReactNode {
  const frameRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() === true;
  const shift = useMotionValue(0);
  const y = useTransform(shift, (px) => `calc(-50% + ${px}px)`);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return undefined;

    let frameId = 0;

    function update(): void {
      frameId = 0;
      const node = frameRef.current;
      if (!node || reduce) {
        shift.set(0);
        return;
      }
      const img = node.querySelector("img");
      if (!img) return;
      const viewHeight = window.innerHeight;
      const rect = node.getBoundingClientRect();
      const travel = viewHeight + rect.height;
      if (travel <= 0) return;
      const progress = Math.min(1, Math.max(0, (viewHeight - rect.top) / travel));
      shift.set((0.5 - progress) * img.offsetHeight * PARALLAX_TRAVEL);
    }

    function requestUpdate(): void {
      if (frameId !== 0) return;
      frameId = window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", requestUpdate, true);
    window.addEventListener("resize", requestUpdate);
    return () => {
      window.removeEventListener("scroll", requestUpdate, true);
      window.removeEventListener("resize", requestUpdate);
      if (frameId !== 0) window.cancelAnimationFrame(frameId);
    };
  }, [reduce, shift]);

  return (
    <div
      ref={frameRef}
      className="relative aspect-[358/445] w-full overflow-hidden lg:aspect-auto lg:h-[46rem] bp1440:h-[49.375rem]"
    >
      <motion.div
        className="size-full"
        style={{ "--hero-parallax-y": y } as MotionStyle}
      >
        <Slot.Image slot={slot} fit="cover" sizes="100vw" className="hero-parallax-image size-full" />
      </motion.div>
      {slot.present ? null : (
        <MediaPlaceholder icon={<PhotosGlyph />} label="Photos coming soon" className="pointer-events-none absolute inset-0 text-ink/40" />
      )}
    </div>
  );
}
