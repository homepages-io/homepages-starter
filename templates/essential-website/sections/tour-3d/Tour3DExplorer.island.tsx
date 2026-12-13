"use client";

// The 3D tour band, the picker it opens (an in-band panel from `lg` up, a full-screen
// dialog below) and the full-screen tour. One tour opens straight from the band.

import * as Dialog from "@radix-ui/react-dialog";
import type { IslandEditor, SlotBindingMap } from "@homepages/concrete";
import { bindItems, Slot, useEditor } from "@homepages/concrete";
import { useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { MediaPlaceholder, TourGlyph } from "@/components/MediaPlaceholder";
import { useRevealPhase } from "@/lib/reveal-phase";
import exitIcon from "./assets/exit.svg";
import tour3dIcon from "./assets/tour-3d-icon.svg";
import { LineRevealText } from "./components/LineRevealText";
import { PICKER_TITLE, TourPicker } from "./components/TourPicker";
import type { Tour3D } from "./section";

export const editor = { live: true } satisfies IslandEditor;

type Tour3DBindings = SlotBindingMap<typeof Tour3D.schema>;

const MOBILE_PICKER_SHELL_CLASS = [
  "fixed inset-0 z-50 flex h-[100dvh] w-[100dvw] flex-col bg-background text-ink lg:hidden",
  "overflow-hidden px-4 pt-5 md:px-5",
].join(" ");
const CTA_CLASS =
  "flex h-11 shrink-0 items-center justify-center gap-2 rounded-control bg-divider px-6 py-1 text-small font-medium leading-none text-ink transition-colors hover:bg-beige-2 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-muted disabled:cursor-not-allowed disabled:opacity-40 max-lg:leading-normal bp1440:h-12 bp1440:gap-3 bp1440:text-base bp1440:leading-none";
// The band's box and its headline, shared by the band and its no-tour state.
const BAND_CLASS =
  "relative aspect-[358/444] w-full overflow-hidden bp390:aspect-[358/444] bp425:aspect-[393/487] bp512:aspect-[480/595] md:aspect-[728/850] lg:aspect-[1920/1080]";
const BAND_COPY_CLASS =
  "absolute inset-0 flex flex-col items-center justify-center gap-4 px-[2.6875rem] text-center max-lg:overflow-hidden lg:gap-4 lg:px-0 bp1440:gap-5";
const HEADLINE_CLASS =
  "w-fit max-w-full text-title font-medium leading-[1.2] tracking-[-0.01em] text-background max-lg:min-h-0 max-lg:overflow-y-auto max-lg:overscroll-contain md:text-[1.75rem] lg:text-[2.5rem] bp1440:!text-[3.375rem] bp1440:tracking-[-0.03375rem]";
const EXIT_CLASS =
  "flex h-11 shrink-0 items-center justify-center gap-3 rounded-control border-none bg-ink px-6 py-1 text-small font-medium leading-none text-background outline-none transition-colors hover:bg-ink/80 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink max-lg:leading-normal bp1440:h-12 bp1440:text-base bp1440:leading-none";

export default function Tour3DExplorer({
  bindings,
  variant,
}: {
  bindings: Tour3DBindings;
  variant: "photo" | "thumbnail";
}): ReactNode {
  const rows = bindItems(bindings.entries);
  const rootRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion() === true;
  const isDesktopPicker = useMinWidth(1024);
  const phase = useRevealPhase(rootRef, reduceMotion);
  const [pickerOpen, setPickerOpen] = useState(false);
  // The row whose tour is open fullscreen, by its `index`; `null` while none is.
  const [activeTourIndex, setActiveTourIndex] = useState<number | null>(null);
  const [pickerPhase, setPickerPhase] = useState<"hidden" | "shown">("hidden");
  // A tour opened from the picker returns to it on exit.
  const returnToPickerRef = useRef(false);
  const { inCanvas, selection } = useEditor();

  const tourRows = rows.filter((row) => row.tour.present);
  const activeTourRow = activeTourIndex === null ? undefined : rows.find((row) => row.index === activeTourIndex);
  const canExplore = tourRows.length > 0;
  // The picker exists only over two or more tours; one tour opens directly.
  const hasPicker = tourRows.length > 1;
  const showPicker = pickerOpen && hasPicker;
  // Selecting a tour row opens the picker, with every row, to edit it.
  const editingPicker = hasPicker && selection?.kind === "slot" && selection.slotId === "entries";
  const pickerRows = editingPicker ? rows : tourRows;

  useEffect(() => {
    if (!editingPicker) return;
    returnToPickerRef.current = false;
    setActiveTourIndex(null);
    setPickerOpen(true);
  }, [editingPicker, selection]);

  useEffect(() => {
    if (activeTourIndex === null) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") closeTour();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeTourIndex]);

  useEffect(() => {
    if (!pickerOpen || activeTourIndex !== null) return undefined;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") setPickerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pickerOpen, activeTourIndex]);

  // The picker's copy reveals two frames after it opens, once the panel has painted hidden.
  useEffect(() => {
    if (!pickerOpen) {
      setPickerPhase("hidden");
      return undefined;
    }
    if (reduceMotion) {
      setPickerPhase("shown");
      return undefined;
    }
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setPickerPhase("shown"));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [pickerOpen, reduceMotion]);

  const openTour = (index: number, fromPicker: boolean): void => {
    // editor-reason: the fullscreen tour must not cover the Canvas while tour fields are edited.
    if (inCanvas) return;
    returnToPickerRef.current = fromPicker;
    setPickerOpen(false);
    setActiveTourIndex(index);
  };

  const openTourFromPicker = (index: number): void => openTour(index, true);
  const closePicker = (): void => setPickerOpen(false);

  const closeTour = (): void => {
    const reopenPicker = returnToPickerRef.current;
    returnToPickerRef.current = false;
    setActiveTourIndex(null);
    if (reopenPicker) setPickerOpen(true);
  };

  const handleExplore = (): void => {
    if (!canExplore) return;
    // editor-reason: Canvas should open the picker for editing while published clicks may open the tour.
    if (inCanvas) {
      if (hasPicker) setPickerOpen(true);
      return;
    }
    if (!hasPicker) {
      openTour(tourRows[0]!.index, false);
      return;
    }
    setPickerOpen(true);
  };

  // The thumbnail case's backdrop is the first tour that has one, as the variant's
  // compute decided; a user who switched to it without one gets the first tour's empty rect.
  const thumbnailRow = tourRows.find((row) => Boolean(row.tour.value?.poster)) ?? tourRows[0];
  if (!thumbnailRow) {
    // No tour to open (a fill or a live edit emptied it after visibility resolved): the
    // band keeps its box, the tours list its backdrop under the shade, and a placeholder
    // sits where the button does. The copy passes the pointer through to the list.
    return (
      <>
        <div ref={rootRef} className={BAND_CLASS}>
          <Slot.List slot={bindings.entries} as="div" className="concrete-image-frame absolute inset-0">
            {rows.map((row) => (
              <Slot.Object key={row.index} slot={row} as="div" className="hidden">
                <Slot.Text slot={row.title} as="p" />
                <Slot.Text slot={row.description} as="p" />
                <Slot.Tour slot={row.tour} frame={false} alt="" className="sr-only" />
              </Slot.Object>
            ))}
          </Slot.List>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-ink/60 mix-blend-multiply" />
          <div className={`pointer-events-none ${BAND_COPY_CLASS}`}>
            <LineRevealText
              slot={bindings.headline}
              shown={phase !== "hidden"}
              reduceMotion={reduceMotion}
              className={`pointer-events-auto ${HEADLINE_CLASS}`}
            />
            <MediaPlaceholder icon={<TourGlyph />} label="3D tour coming soon" className="text-background/70" />
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div ref={rootRef} className={BAND_CLASS}>
        {variant === "photo" ? (
          <Slot.Image
            slot={bindings.backdrop}
            alt=""
            frame={false}
            fit="cover"
            sizes="100vw"
            className="absolute inset-0 size-full object-cover"
          />
        ) : (
          <Slot.Image
            slot={thumbnailRow.tour}
            selectable={false}
            alt=""
            frame={false}
            fit="cover"
            sizes="100vw"
            className="absolute inset-0 size-full object-cover"
          />
        )}
        {/* The shade and the copy pass the pointer through, so a click on the band
            selects the backdrop photo. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-ink/60 mix-blend-multiply"
        />
        <div className={`pointer-events-none ${BAND_COPY_CLASS}`}>
          <LineRevealText
            slot={bindings.headline}
            shown={phase !== "hidden"}
            reduceMotion={reduceMotion}
            className={`pointer-events-auto ${HEADLINE_CLASS}`}
          />
          <button
            type="button"
            disabled={!canExplore}
            aria-disabled={!canExplore}
            onClick={handleExplore}
            className={`pointer-events-auto ${CTA_CLASS}`}
          >
            <img src={tour3dIcon} alt="" aria-hidden="true" className="h-auto w-[1.0625rem] shrink-0" />
            Explore in 3D
          </button>
        </div>

        {showPicker && isDesktopPicker ? (
          <div
            className="absolute inset-0 z-10 hidden items-center justify-center lg:flex"
            role="dialog"
            aria-modal="true"
            aria-labelledby="tour-picker-title"
          >
            <button
              type="button"
              aria-label="Close picker"
              className="absolute inset-0 bg-ink/60 mix-blend-multiply"
              onClick={() => setPickerOpen(false)}
            />
            <TourPicker
              bindings={bindings}
              pickerPhase={pickerPhase}
              reduceMotion={reduceMotion}
              tourRows={pickerRows}
              onSelectEntry={openTourFromPicker}
              onClose={closePicker}
              closeMode="button"
              titleId="tour-picker-title"
            />
          </div>
        ) : null}
      </div>

      {/* The picker's rows, always marked so the editor can select them with the picker closed. */}
      <div className="hidden" aria-hidden="true">
        <Slot.List slot={bindings.entries} as="div">
          {rows.map((row) => (
            <Slot.Object key={row.index} slot={row} as="div">
              <Slot.Text slot={row.title} as="p" />
              <Slot.Text slot={row.description} as="p" />
              <Slot.Tour slot={row.tour} frame={false} alt="" className="sr-only" />
            </Slot.Object>
          ))}
        </Slot.List>
      </div>

      <Dialog.Root open={showPicker && !isDesktopPicker} onOpenChange={setPickerOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-background lg:hidden" />
          <Dialog.Content aria-describedby={undefined} className={MOBILE_PICKER_SHELL_CLASS}>
            <Dialog.Title className="sr-only">{PICKER_TITLE}</Dialog.Title>
            <TourPicker
              bindings={bindings}
              pickerPhase={pickerPhase}
              reduceMotion={reduceMotion}
              tourRows={pickerRows}
              onSelectEntry={openTourFromPicker}
              onClose={closePicker}
              closeMode="dialog"
            />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {activeTourRow
        ? createPortal(
          <div className="fixed inset-0 z-[60] flex h-[100dvh] w-[100dvw] flex-col bg-ink p-0 lg:bg-background lg:p-4 bp1440:!p-5">
            <div className="relative min-h-0 flex-1 overflow-hidden">
              <Slot.Tour
                slot={activeTourRow.tour}
                selectable={false}
                frame={false}
                alt="3D property tour"
                className="absolute inset-0 size-full border-0"
              />
              <button
                type="button"
                onClick={closeTour}
                className={`${EXIT_CLASS} absolute lg:top-4  lg:right-4 top-4 right-4 md:top-5 md:right-5 z-10 bp1440:!top-5 bp1440:!right-5`}
              >
                Exit
                <img src={exitIcon} alt="" aria-hidden="true" className="size-6 shrink-0" />
              </button>
            </div>
          </div>,
          document.body,
        )
        : null}
    </>
  );
}

// The picker's layout switch, `lg` in px: the in-band panel and the dialog are two trees.
function useMinWidth(minWidth: number): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia(`(min-width: ${minWidth}px)`);
    const update = (): void => setMatches(mediaQuery.matches);
    update();
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, [minWidth]);

  return matches;
}
