"use client";

import { Slot } from "@homepages/concrete";
import type { ReactNode } from "react";

import type { RevealPhase } from "@/lib/reveal-phase";
import type { AmenitiesBindings } from "../AmenitiesMotion.island";
import downloadIcon from "../assets/download.svg";
import { AnimatedControl } from "./AnimatedControl";

const PRIMARY_BUTTON_CLASS =
  "flex h-11 max-lg:w-full cursor-pointer items-center justify-center gap-3 whitespace-nowrap rounded-control bg-ink px-6 text-small font-medium leading-none text-background transition-colors hover:bg-ink/80 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-40 max-lg:leading-normal bp1440:h-12 bp1440:text-base bp1440:leading-none";

type BrochureActionsProps = {
  bindings: AmenitiesBindings;
  phase: RevealPhase;
  reduceMotion: boolean;
  copyPresent: boolean;
  lineCount: number;
};

export function BrochureActions({
  bindings,
  phase,
  reduceMotion,
  copyPresent,
  lineCount,
}: BrochureActionsProps): ReactNode {
  return (
    <div className="flex w-full flex-col lg:flex-row lg:items-center">
      <AnimatedControl
        index={0}
        phase={phase}
        reduceMotion={reduceMotion}
        copyPresent={copyPresent}
        lineCount={lineCount}
      >
        <Slot.Download
          slot={bindings.brochure}
          hidden={!bindings.brochure.present}
          className={`${PRIMARY_BUTTON_CLASS} lg:w-auto lg:shrink-0`}
        >
          <span>Download brochure</span>
          <span className="flex size-6 shrink-0 items-center justify-center">
            <img
              src={downloadIcon}
              alt=""
              aria-hidden="true"
              className="size-[0.9375rem]"
            />
          </span>
        </Slot.Download>
      </AnimatedControl>
    </div>
  );
}
