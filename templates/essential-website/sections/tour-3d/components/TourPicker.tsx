"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { type ItemBinding, Slot, type SlotBindingMap } from "@homepages/concrete";
import { type ReactNode, useCallback, useLayoutEffect, useRef, useState } from "react";

import closeIcon from "@/assets/close.svg";
import type { Tour3D } from "../section";
import { LineRevealText } from "./LineRevealText";

// The picker is a control, not content: its copy is fixed chrome.
export const PICKER_TITLE = "Select a residence to tour";
const PICKER_SUBTITLE = "Walk through any of the units below.";

type Tour3DBindings = SlotBindingMap<typeof Tour3D.schema>;
type EntryRow = ItemBinding<typeof Tour3D.schema.slots.entries>;

// The design's panel: 671×462 at 1024, growing to 671×558 at 1280 and 671×632 from 1440.
const PICKER_PANEL_CLASS = [
  "flex min-h-0 w-full min-w-0 flex-col overflow-hidden bg-background pb-8",
  "max-lg:max-h-none max-lg:gap-6",
  "lg:h-[clamp(28.875rem,calc(28.875rem+(100vw-64rem)*0.375),34.875rem)]",
  "lg:max-w-[41.9375rem] lg:gap-5 lg:px-6 lg:pt-6",
  "bp1440:h-[39.5rem] bp1440:max-w-[41.9375rem] bp1440:gap-8 bp1440:px-12 bp1440:pt-12",
].join(" ");
// The drawn scrollbar thumb's height in px (the 7.6875rem bar below).
const PICKER_SCROLLBAR_HEIGHT = 123;

/**
 * The picker's panel: its copy, a close control and the tour list, with a drawn scrollbar
 * from `lg` up. `closeMode` "dialog" is the Radix dialog's own close below `lg`.
 */
export function TourPicker({
  bindings,
  pickerPhase,
  reduceMotion,
  tourRows,
  onSelectEntry,
  onClose,
  closeMode,
  titleId,
}: {
  bindings: Tour3DBindings;
  pickerPhase: "hidden" | "shown";
  reduceMotion: boolean;
  tourRows: EntryRow[];
  onSelectEntry: (index: number) => void;
  onClose: () => void;
  closeMode: "button" | "dialog";
  titleId?: string;
}): ReactNode {
  const closeControl =
    closeMode === "dialog" ? (
      <Dialog.Close type="button" aria-label="Close picker" className="grid size-6 shrink-0 place-items-center rounded-control focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink">
        <img src={closeIcon} alt="" aria-hidden="true" className="size-full" />
      </Dialog.Close>
    ) : (
      <button type="button" aria-label="Close picker" className="grid size-6 shrink-0 place-items-center rounded-control focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink lg:size-6 bp1440:size-8" onClick={onClose}>
        <img src={closeIcon} alt="" aria-hidden="true" className="size-full" />
      </button>
    );

  const listRef = useRef<HTMLDivElement>(null);
  const [scrollbar, setScrollbar] = useState({ visible: false, offset: 0 });

  const updateScrollbar = useCallback((): void => {
    const node = listRef.current;
    if (!node) return;
    const scrollableDistance = node.scrollHeight - node.clientHeight;
    const visible = scrollableDistance > 1;
    const maxOffset = Math.max(0, node.clientHeight - PICKER_SCROLLBAR_HEIGHT);
    const offset = visible
      ? (node.scrollTop / scrollableDistance) * maxOffset
      : 0;
    setScrollbar((current) =>
      current.visible === visible && Math.abs(current.offset - offset) < 0.5
        ? current
        : { visible, offset },
    );
  }, []);

  useLayoutEffect(() => {
    updateScrollbar();
    const node = listRef.current;
    if (!node) return undefined;
    const observer = new ResizeObserver(updateScrollbar);
    observer.observe(node);
    if (node.firstElementChild) observer.observe(node.firstElementChild);
    return () => observer.disconnect();
  }, [pickerPhase, tourRows.length, updateScrollbar]);

  return (
    <div className={`relative z-10 max-lg:min-h-0 max-lg:w-full max-lg:flex-1 lg:mx-4 lg:w-[calc(100%-2rem)] ${PICKER_PANEL_CLASS}`}>
      <div className="flex w-full shrink-0 items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <LineRevealText
            text={PICKER_TITLE}
            shown={pickerPhase === "shown"}
            reduceMotion={reduceMotion}
            className="w-fit max-w-full text-subtitle font-medium leading-[1.3] lg:text-[1.75rem] max-bp1440:lg:leading-[1.2] bp1440:text-[2.5rem] bp1440:tracking-[-0.025rem]"
            titleId={titleId}
          />
          <LineRevealText
            text={PICKER_SUBTITLE}
            shown={pickerPhase === "shown"}
            reduceMotion={reduceMotion}
            lineOffset={1}
            className="text-base font-normal leading-[1.4] text-ink/40 lg:text-base bp1440:text-xl bp1440:font-medium bp1440:text-ink/20"
          />
        </div>
        {closeControl}
      </div>

      <div className="relative min-h-0 flex-1">
        <div
          ref={listRef}
          onScroll={updateScrollbar}
          className="h-full min-h-0 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:w-[calc(100%+1.625rem)] lg:pr-[1.625rem]"
        >
          <Slot.List
            slot={bindings.entries}
            as="div"
            className="flex flex-col gap-2"
          >
            {tourRows.map((row) => (
              <Slot.Object
                key={row.index}
                slot={row}
                as="button"
                type="button"
                disabled={!row.tour.present}
                onClick={() => onSelectEntry(row.index)}
                className="flex w-full cursor-pointer flex-col gap-1 rounded-lg bg-surface p-4 text-left transition-colors hover:bg-divider focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-muted disabled:cursor-not-allowed lg:gap-1 bp1440:gap-2 bp1440:p-5"
              >
                <Slot.Text
                  slot={row.title}
                  as="span"
                  className="block w-fit max-w-full text-lg font-medium leading-[1.4] bp1440:text-2xl"
                />
                <Slot.Text
                  slot={row.description}
                  as="span"
                  className="block w-fit max-w-full text-small leading-[1.4] text-ink/40 bp1440:text-base"
                />
              </Slot.Object>
            ))}
          </Slot.List>
        </div>
        {scrollbar.visible ? (
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 hidden lg:block">
            <div
              className="absolute -right-[1.625rem] top-0 h-[7.6875rem] w-[0.1875rem] bg-divider"
              style={{ transform: `translateY(${scrollbar.offset}px)` }}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
