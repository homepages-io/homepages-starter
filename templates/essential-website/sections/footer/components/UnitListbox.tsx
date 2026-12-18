"use client";

// The lead form's "I'm interested in" control: a button and its listbox of the property's
// units. The state is the form's (../lib/unit-listbox.ts reduces it); in the canvas the
// list opens onto the unit row the editor selects and stays open while it is edited. The
// form draws it only for two or more units (./LeadForm.tsx sends a sole unit unasked).

import { bindItems, Slot, type SlotBindingMap, useEditor } from "@homepages/concrete";
import { type ReactNode, useEffect, useRef } from "react";

import chevronIcon from "../assets/chevron.svg";
import { FIELD_CLASS } from "../lib/form-classes";
import {
  handleUnitListboxKey,
  revealUnitFromSelection,
  selectUnit,
  toggleUnitListbox,
  unitLabel,
  type UnitListboxState,
} from "../lib/unit-listbox";
import type { Footer } from "../section";

type UnitOptions = SlotBindingMap<typeof Footer.schema>["unit_options"];

export function UnitListbox({ unitOptions, state, onChange, listId }: {
  unitOptions: UnitOptions;
  state: UnitListboxState;
  onChange: (state: UnitListboxState) => void;
  listId: string;
}): ReactNode {
  const { inCanvas, selection } = useEditor();
  const units = bindItems(unitOptions);
  const optionCount = units.length;
  const rootRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef(state);
  const selected = state.selectedIndex === null ? undefined : units[state.selectedIndex];
  const selectedLabel = state.selectedIndex === null ? "" : unitLabel(selected?.name.value || "", state.selectedIndex);

  stateRef.current = state;

  useEffect(() => {
    if (selection?.kind !== "slot" || selection.slotId !== unitOptions.id) return;
    const revealed = revealUnitFromSelection(optionCount, selection.itemIndex);
    if (!revealed) return;
    const current = stateRef.current;
    if (current.open === revealed.open && current.highlightedIndex === revealed.highlightedIndex) return;
    onChange({ ...current, ...revealed });
  }, [unitOptions.id, onChange, optionCount, selection]);

  useEffect(() => {
    if (!state.open) return undefined;

    function handlePointer(event: PointerEvent): void {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        // editor-reason: an outside click while a unit option is selected would hide the row being edited.
        if (inCanvas && selection?.kind === "slot" && selection.slotId === unitOptions.id) return;
        onChange({ ...state, open: false });
      }
    }

    function handleKey(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        event.preventDefault();
        onChange(handleUnitListboxKey(state, optionCount, event.key));
      }
    }

    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [unitOptions.id, inCanvas, onChange, optionCount, selection, state]);

  return (
    <div ref={rootRef} className="relative w-full">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={state.open}
        aria-controls={listId}
        aria-label="I’m interested in"
        className={`${FIELD_CLASS} flex items-center justify-between text-left ${state.open ? "border-background/10" : ""}`}
        onClick={() => onChange(toggleUnitListbox(state, optionCount))}
        onKeyDown={(event) => {
          const next = handleUnitListboxKey(state, optionCount, event.key);
          if (next !== state) {
            event.preventDefault();
            onChange(next);
          }
        }}
      >
        <span className={selectedLabel ? "text-surface" : "text-background/30"}>
          {selectedLabel || "I’m interested in..."}
        </span>
        <span className="grid size-6 shrink-0 place-items-center">
          <img src={chevronIcon} alt="" aria-hidden="true" className={`h-[0.4375rem] w-3 ${state.open ? "rotate-180" : ""}`} />
        </span>
      </button>
      <div className="absolute z-10 mt-1 w-full rounded-control shadow-dropdown" hidden={!state.open}>
        <div className="relative overflow-hidden rounded-control bg-grey">
          <Slot.List
            slot={unitOptions}
            as="ul"
            id={listId}
            role="listbox"
            className="max-h-[17.25rem] w-full overflow-y-auto py-2 md:max-h-[25.0625rem] lg:max-h-[14.5rem] bp1440:max-h-[14.3125rem]"
          >
            {units.map((item) => {
              const highlighted = item.index === state.highlightedIndex;
              return (
                <Slot.Object key={item.index} slot={item} as="li" role="none">
                  <button
                    type="button"
                    role="option"
                    aria-selected={item.index === state.selectedIndex}
                    className={`flex h-12 w-full items-center px-4 text-left text-small text-surface hover:bg-background/10 focus-visible:bg-background/10 focus-visible:outline-none ${highlighted ? "bg-background/10" : ""}`}
                    onMouseEnter={() => onChange({ ...state, highlightedIndex: item.index })}
                    onClick={() => {
                      const next = selectUnit(state, optionCount, item.index);
                      // editor-reason: clicking an option in the canvas selects the list for editing; closing would hide the values being edited.
                      onChange(inCanvas ? { ...next, open: true } : next);
                    }}
                  >
                    {unitLabel(item.name.value, item.index)}
                  </button>
                </Slot.Object>
              );
            })}
          </Slot.List>
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[7.179875rem] rounded-b-control bg-gradient-to-t from-grey to-grey/0" />
        </div>
      </div>
    </div>
  );
}
