"use client";

// The amenity list and its "Show all" fold: four rows at rest on a phone, six from lg.
// Rows past six sit in a collapsing panel; every row stays mounted for the editor.

import { bindItems, type ItemBinding, Slot, type SlotBinding } from "@homepages/concrete";
import { motion } from "motion/react";
import type { CSSProperties, ReactNode } from "react";

import { getButtonDelay, getLineDelay, LINE_FADE_SECONDS } from "@/lib/motion-timeline";
import type { RevealPhase } from "@/lib/reveal-phase";
import type { AmenitiesBindings } from "../AmenitiesMotion.island";
import chevronExpandIcon from "../assets/chevron-expand.svg";
import { amenityGlyph } from "../lib/presentation";

export const MOBILE_COLLAPSED_AMENITY_COUNT = 4;
const DESKTOP_COLLAPSED_AMENITY_COUNT = 6;

const DISCLOSURE_SECONDS = 0.28;
const EXTRA_STAGGER_SECONDS = 0.04;

// The rows reveal after a second control's slot (getButtonDelay(1, …)) plus this gap.
const LIST_REVEAL_OFFSET_SECONDS = 0.16;

const GRID_CLASS = "flex w-full flex-col gap-2 lg:grid lg:grid-cols-2 lg:gap-3";

type AmenityRow = AmenitiesBindings["amenities"] extends SlotBinding<infer Definition>
  ? ItemBinding<Definition>
  : never;

type FeatureListProps = {
  bindings: AmenitiesBindings;
  expanded: boolean;
  phase: RevealPhase;
  reduceMotion: boolean;
  copyLineCount: number;
  onToggleExpanded: () => void;
};

export function FeatureList({
  bindings,
  expanded,
  phase,
  reduceMotion,
  copyLineCount,
  onToggleExpanded,
}: FeatureListProps): ReactNode {
  const rows = bindItems(bindings.amenities);
  const shown = phase !== "hidden";
  const animatingIn = phase === "shown" && !reduceMotion;
  const showToggle = rows.length > MOBILE_COLLAPSED_AMENITY_COUNT;
  const visibleRows = rows.slice(0, DESKTOP_COLLAPSED_AMENITY_COUNT);
  const extraRows = rows.slice(DESKTOP_COLLAPSED_AMENITY_COUNT);

  return (
    <div className="flex w-full flex-col items-center gap-6 lg:gap-5 lg:items-start bp1440:gap-8">
      <Slot.List slot={bindings.amenities} as="div" className="w-full">
        <div className={GRID_CLASS}>
          {visibleRows.map((row, index) => (
            <FeatureRow
              key={row.index}
              row={row}
              revealIndex={index}
              shown={shown}
              animatingIn={animatingIn}
              copyLineCount={copyLineCount}
              className={index >= MOBILE_COLLAPSED_AMENITY_COUNT && !expanded ? "max-lg:hidden" : ""}
            />
          ))}
        </div>

        {extraRows.length > 0 ? (
          <div
            className={`grid ${
              expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
            } transition-[grid-template-rows] duration-[0.28s] ease-out motion-reduce:transition-none`}
            inert={!expanded}
          >
            <div className="min-h-0 overflow-hidden">
              <div className={`${GRID_CLASS} mt-2 lg:mt-3`}>
                {extraRows.map((row, extraIndex) => (
                  <FeatureRow
                    key={row.index}
                    row={row}
                    revealIndex={DESKTOP_COLLAPSED_AMENITY_COUNT + extraIndex}
                    shown={shown}
                    animatingIn={animatingIn}
                    copyLineCount={copyLineCount}
                    disclosureIndex={extraIndex}
                    disclosureOpen={expanded}
                    reduceMotion={reduceMotion}
                  />
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </Slot.List>

      {showToggle ? (
        <motion.button
          type="button"
          initial={false}
          animate={{ opacity: shown ? 1 : 0, y: shown ? 0 : 6 }}
          transition={
            animatingIn
              ? {
                  duration: LINE_FADE_SECONDS,
                  delay: getButtonDelay(1, copyLineCount) + LIST_REVEAL_OFFSET_SECONDS + getLineDelay(rows.length),
                  ease: "easeOut",
                }
              : { duration: 0 }
          }
          className={`group inline-flex items-center rounded-control text-small font-medium leading-none text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-muted bp1440:gap-3 max-bp1920:bp1440:text-base max-bp1920:bp1440:leading-none ${
            rows.length <= DESKTOP_COLLAPSED_AMENITY_COUNT ? "lg:hidden" : ""
          }`}
          aria-expanded={expanded}
          onClick={onToggleExpanded}
        >
          <span className="leading-none">{expanded ? "Show less" : `Show all (${rows.length})`}</span>
          <img
            src={chevronExpandIcon}
            alt=""
            aria-hidden="true"
            className={`block size-6 shrink-0 transition-transform duration-[0.28s] ease-out motion-reduce:transition-none bp1440:size-8 ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </motion.button>
      ) : null}
    </div>
  );
}

function FeatureRow({
  row,
  revealIndex,
  shown,
  animatingIn,
  copyLineCount,
  disclosureIndex,
  disclosureOpen,
  reduceMotion,
  className = "",
}: {
  row: AmenityRow;
  revealIndex: number;
  shown: boolean;
  animatingIn: boolean;
  copyLineCount: number;
  disclosureIndex?: number;
  disclosureOpen?: boolean;
  reduceMotion?: boolean;
  className?: string;
}): ReactNode {
  const isDisclosureRow =
    disclosureIndex !== undefined && disclosureOpen !== undefined;

  if (isDisclosureRow) {
    return (
      <motion.div
        className={className}
        initial={false}
        animate={{ opacity: disclosureOpen ? 1 : 0, y: disclosureOpen ? 0 : 6 }}
        transition={
          disclosureOpen && !reduceMotion
            ? {
                duration: DISCLOSURE_SECONDS,
                delay: disclosureIndex * EXTRA_STAGGER_SECONDS,
                ease: "easeOut",
              }
            : { duration: 0 }
        }
      >
        <FeatureRowContent row={row} />
      </motion.div>
    );
  }

  return (
    <motion.div
      className={className}
      initial={false}
      animate={{ opacity: shown ? 1 : 0, y: shown ? 0 : 6 }}
      transition={
        animatingIn
          ? {
              duration: LINE_FADE_SECONDS,
              delay: getButtonDelay(1, copyLineCount) + LIST_REVEAL_OFFSET_SECONDS + getLineDelay(revealIndex),
              ease: "easeOut",
            }
          : { duration: 0 }
      }
    >
      <FeatureRowContent row={row} />
    </motion.div>
  );
}

function FeatureRowContent({
  row,
}: {
  row: AmenityRow;
}): ReactNode {
  const glyph = amenityGlyph(row.icon.value);
  // A retired key has no file here; its modifier in globals.css sets the same property.
  const glyphImage = glyph ? ({ "--listing-icon-image": `url("${glyph}")` } as CSSProperties) : undefined;

  return (
    <Slot.Object
      slot={row}
      as="div"
      className="flex w-full items-center gap-3 bg-surface px-4 py-[1.125rem] md:px-5 md:py-5 bp1440:px-5 bp1440:py-6"
    >
      <Slot.Select
        slot={row.icon}
        as="span"
        className={row.icon.value ? "flex size-6 shrink-0 items-center justify-center" : "sr-only"}
      >
        {row.icon.value ? (
          <span
            aria-hidden="true"
            className={`listing-icon size-6 listing-icon--${row.icon.value}`}
            style={glyphImage}
          />
        ) : null}
      </Slot.Select>
      <p className="min-w-0 flex-1 text-small leading-[1.4] text-ink bp1440:text-base">
        <Slot.Text slot={row.title} as="span" />
        {row.detail.present ? (
          <>
            {" "}
            <Slot.Text slot={row.detail} as="span" className="text-ink/40" />
          </>
        ) : null}
      </p>
    </Slot.Object>
  );
}
