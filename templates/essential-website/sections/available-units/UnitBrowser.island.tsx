"use client";

import * as Dialog from "@radix-ui/react-dialog";
import type { IslandEditor, ItemBinding, SlotBinding, SlotBindingMap } from "@homepages/concrete";
import { bindItems, Slot, useEditor, useIslandId } from "@homepages/concrete";
import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { useRevealPhase } from "@/lib/reveal-phase";
import filterIcon from "./assets/filter.svg";
import { DesktopFilters } from "./components/DesktopFilters";
import { FilterPanel } from "./components/FilterPanel";
import { FloorPlanDialog } from "./components/FloorPlanDialog";
import { MarkerRegistry } from "./components/MarkerRegistry";
import { UnitCard } from "./components/UnitCard";
import { UnitLabels } from "./components/UnitLabels";
import { UnitPageNav } from "./components/UnitPageNav";
import { unitPlans } from "./lib/floor-plans";
import { nextOpenUnit, resolveOpenUnit, type RequestedOpenUnit } from "./lib/open-unit";
import { deriveSizeRange, hasUsableSizeRange } from "./lib/size-range";
import {
  countActiveUnitFilters,
  deriveBathroomSteps,
  deriveBedroomSteps,
  EMPTY_UNIT_FILTERS,
  matchesUnitFilters,
  resetAllUnitFilters,
  resetFilterGroup,
  type FilterGroup,
  type UnitFilterState,
} from "./lib/unit-filters";
import { chunkRows, pageOfUnit, unitPageVisibilityCss } from "./lib/unit-pages";
import type { AvailableUnits } from "./section";

// The unit browser's state: the filters, the open unit, the page and the floor plan in
// fullscreen. Pages are radios and their CSS (./lib/unit-pages.ts), so paging and the
// native <details> toggle keep working before the island hydrates. The residences on a
// page share a <details name>, so opening one natively closes the other (a single-open
// accordion) even where React never runs.

// Live in the canvas, so the selected unit opens and turns to its page, and its
// floor-plan tabs switch plans. The canvas shields every unselected row (select-first),
// so a card's toggle there is the selection; a section swap after a panel edit
// re-hydrates the island, and the selection reopens the unit being edited.
export const editor = { live: true } satisfies IslandEditor;

/** The section's whole binding map — this island renders every one of its slots. */
export type AvailableUnitsBindings = SlotBindingMap<typeof AvailableUnits.schema>;
export type UnitRow = AvailableUnitsBindings["units"] extends SlotBinding<infer D> ? ItemBinding<D> : never;

const PAGE_SIZE = 8;
const FADE_BASE =
  "transition-[opacity,transform] duration-[0.35s] ease-[cubic-bezier(0.25,0.1,0.25,1)] motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none";

function closeFilterPopovers(): void {
  document.querySelectorAll<HTMLElement>("[data-filter-popover]").forEach((popover) => {
    if (popover.matches(":popover-open")) popover.hidePopover();
  });
}

export default function UnitBrowser({
  bindings,
  footerHref,
}: {
  bindings: AvailableUnitsBindings;
  footerHref?: string;
}): ReactNode {
  const rows = useMemo(() => bindItems(bindings.units), [bindings.units]);
  const bedroomSteps = useMemo(() => deriveBedroomSteps(rows.map((row) => row.beds.value)), [rows]);
  const bathroomSteps = useMemo(() => deriveBathroomSteps(rows.map((row) => row.baths.value)), [rows]);
  const sizeValues = useMemo(
    () => rows.map((row) => row.sqft.value).filter((value): value is number => (
      typeof value === "number" && Number.isFinite(value) && value > 0
    )),
    [rows],
  );
  const sizeRange = useMemo(() => deriveSizeRange(sizeValues), [sizeValues]);
  const { inCanvas, selection } = useEditor();
  const revealRootRef = useRef<HTMLDivElement>(null);
  // Read in the reveal's layout effect only, so the server's `false` never reaches a frame;
  // motion's own hook would pull the motion runtime into a chunk that has none.
  const phase = useRevealPhase(revealRootRef, typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  // editor-reason: fullscreen takeovers are replaced or suppressed so they cannot cover the page being edited.
  const takeoversEnabled = !inCanvas;
  const [requestedOpenUnit, setRequestedOpenUnit] = useState<RequestedOpenUnit>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState<UnitFilterState>(EMPTY_UNIT_FILTERS);
  const [floorplan, setFloorplan] = useState<{ row: UnitRow; plan: number } | null>(null);
  const filterTrigger = useRef<HTMLElement | null>(null);
  const islandId = useIslandId();
  const floorplanTrigger = useRef<HTMLElement | null>(null);
  const filterWasOpen = useRef(false);
  const floorplanWasOpen = useRef(false);
  const activeFilterCount = countActiveUnitFilters(filters, sizeRange);
  const showFilterControls = bedroomSteps.length > 0 || bathroomSteps.length > 0 || hasUsableSizeRange(sizeRange);
  const showControls = rows.length > 2;
  const showUnitLabels = rows.length > 1;
  const oneFloorLayout = rows.length > 0 && rows.every((row) => unitPlans(row.value.floor_plans).length === 1);
  const filteredRows = useMemo(
    () => rows.filter((row) => matchesUnitFilters({ beds: row.beds.value, baths: row.baths.value, sqft: row.sqft.value }, filters, sizeRange)),
    [rows, filters, sizeRange],
  );
  const pages = useMemo(() => chunkRows(filteredRows, PAGE_SIZE), [filteredRows]);
  const pageCount = pages.length;
  const filterPopoverId = (group: FilterGroup): string => `${islandId}-filter-${group}`;
  const unitPageTabId = (pageIndex: number): string => `${islandId}-unit-page-${pageIndex}`;

  /** Each part's reveal on view, staggered by `delay`; nothing while the section is static. */
  function fade(delay = ""): string {
    if (phase === "static") return "";
    return `${FADE_BASE} ${delay} ${phase === "shown" ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`;
  }

  // A closing filter returns focus to its trigger, or to the chip that replaced it.
  useEffect(() => {
    if (filterWasOpen.current && !filterOpen) {
      const trigger = filterTrigger.current;
      const group = trigger?.dataset.filterTrigger;
      const replacement = group
        ? document.querySelector<HTMLElement>(`[data-filter-clear="${group}"], [data-filter-trigger="${group}"]`)
        : null;
      (trigger?.isConnected ? trigger : replacement)?.focus();
    }
    filterWasOpen.current = filterOpen;
  }, [filterOpen]);

  useEffect(() => {
    if (floorplanWasOpen.current && floorplan === null) floorplanTrigger.current?.focus();
    floorplanWasOpen.current = floorplan !== null;
  }, [floorplan]);

  // An anchored popover would drift from its chip on scroll, so scrolling the page closes it.
  useEffect(() => {
    const closeOnScroll = (event: Event): void => {
      const target = event.target;
      if (target instanceof Element && target.closest("[data-filter-popover]")) return;
      closeFilterPopovers();
    };
    window.addEventListener("scroll", closeOnScroll, true);
    return () => window.removeEventListener("scroll", closeOnScroll, true);
  }, []);

  // The editor's selection opens its unit and turns to its page; null on a published page.
  // A unit the filters drop sits on no page, so only its open state moves.
  useEffect(() => {
    if (selection?.kind !== "slot" || selection.slotId !== bindings.units.id) return;
    const index = selection.itemIndex;
    if (index === undefined) return;
    const page = pageOfUnit(pages, index);
    if (page !== null) {
      const radio = document.getElementById(unitPageTabId(page));
      if (radio instanceof HTMLInputElement) radio.checked = true;
    }
    setRequestedOpenUnit(index);
  }, [selection]);

  function openFilters(): void {
    filterTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setFilterOpen(true);
  }

  function closeFilters(): void {
    setFilterOpen(false);
  }

  function showUnitPage(pageIndex: number): void {
    const radio = document.getElementById(unitPageTabId(pageIndex));
    if (radio instanceof HTMLInputElement) radio.checked = true;
    setRequestedOpenUnit(null);
  }

  function commitFilters(nextFilters: UnitFilterState): void {
    setFilters(nextFilters);
    showUnitPage(0);
  }

  function clearFilter(group: FilterGroup): void {
    commitFilters(resetFilterGroup(filters, group));
  }

  function clearAllFilters(): void {
    commitFilters(resetAllUnitFilters());
  }

  function clearAllDesktopFilters(): void {
    clearAllFilters();
    closeFilters();
    closeFilterPopovers();
  }

  /** `expanded` is whether the clicked card is its page's open unit. */
  function toggleUnit(index: number, expanded: boolean): void {
    setRequestedOpenUnit(nextOpenUnit(expanded ? index : null, index));
  }

  function openFloorplan(row: UnitRow, plan: number): void {
    // editor-reason: the floor-plan viewer is a fullscreen takeover and would hide the page being edited.
    if (!takeoversEnabled) return;
    floorplanTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setFloorplan({ row, plan });
  }

  function changeFloorplanPlan(plan: number): void {
    setFloorplan((current) => (current ? { ...current, plan } : null));
  }

  function closeFloorplan(): void {
    setFloorplan(null);
  }

  const filterPanel = (
    <FilterPanel
      filters={filters}
      bedroomSteps={bedroomSteps}
      bathroomSteps={bathroomSteps}
      sizeRange={sizeRange}
      sizeValues={sizeValues}
      totalCount={rows.length}
      onChange={commitFilters}
      onClose={closeFilters}
      onClear={clearAllFilters}
    />
  );

  return (
    <div ref={revealRootRef} className="mx-auto w-full min-w-0 max-w-[48rem] overflow-hidden px-3 py-12 bp390:px-4 md:px-4 md:max-w-none lg:bg-background lg:py-0 bp1440:!px-5">
      <div className="min-w-0 lg:bg-surface lg:px-4 lg:py-16 bp1440:!px-5 bp1440:!py-25 bp1920:!px-[11.25rem] bp1920:!py-[9.375rem]">
        <div data-available-units-rail className="mx-auto flex w-full min-w-0 flex-col gap-6 lg:gap-4 bp1440:gap-8 bp1920:max-w-[95rem]">
          <div className="flex flex-col gap-6 md:gap-6 lg:gap-8">
            <h2 className={`max-w-[calc(100vw-3.75rem)] text-[1.75rem] font-medium leading-[1.2] tracking-[-0.0625rem] bp390:max-w-none lg:text-[2.5rem] lg:tracking-[-0.025rem] bp1440:!text-[3.375rem] bp1440:!tracking-[-0.0625rem] bp1440:mb-4 ${fade()}`}>
              <Slot.Text slot={bindings.section_title} as="span" data-available-units-heading-label />
            </h2>
            {showFilterControls ? (
              <>
                <div className={`md:hidden ${fade("delay-[80ms]")}`}>
                  <button
                    type="button"
                    onClick={openFilters}
                    aria-haspopup="dialog"
                    className={`flex h-11 w-full items-center justify-center gap-2 rounded-control px-4 text-small font-medium leading-5 text-ink transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-muted bp512:px-6 bp1440:h-12 bp1440:leading-none ${activeFilterCount > 0 ? "bg-beige-2" : "bg-divider hover:bg-beige-2"}`}
                  >
                    <img src={filterIcon} alt="" aria-hidden="true" className="size-6" />
                    {activeFilterCount > 0 ? `Filters (${activeFilterCount})` : "Filters"}
                  </button>
                </div>
                <DesktopFilters
                  filters={filters}
                  bedroomSteps={bedroomSteps}
                  bathroomSteps={bathroomSteps}
                  sizeRange={sizeRange}
                  sizeValues={sizeValues}
                  totalCount={rows.length}
                  activeFilterCount={activeFilterCount}
                  popoverId={filterPopoverId}
                  className={fade("delay-[80ms]")}
                  onChange={commitFilters}
                  onClear={clearFilter}
                  onClearAll={clearAllDesktopFilters}
                />
              </>
            ) : null}
          </div>

          <div data-unit-pager={pageCount > 1 ? "" : undefined} className="contents">
            {pageCount > 1 ? (
              <>
                <style>{unitPageVisibilityCss(pageCount)}</style>
                {pages.map((_, pageIndex) => (
                  <input
                    key={unitPageTabId(pageIndex)}
                    type="radio"
                    name={`${islandId}-unit-page`}
                    id={unitPageTabId(pageIndex)}
                    data-unit-page-tab={pageIndex}
                    defaultChecked={pageIndex === 0}
                    className="sr-only"
                    onChange={() => setRequestedOpenUnit(null)}
                  />
                ))}
              </>
            ) : null}
            <div className="contents bp390:flex bp390:flex-col bp390:gap-2 lg:gap-3">
              {/* Selectable: the canvas resolves a click to the nearest selectable list marker,
                  then its row and field. Declining selection here sent every click inside a
                  residence (title, specs, plan, description, features) up to the section. */}
              <Slot.List slot={bindings.units} as="div" className={`flex w-full min-w-0 flex-col gap-2 lg:gap-3 ${fade("delay-[160ms]")}`}>
                {pages.flatMap((pageRows, pageIndex) => {
                  const openUnit = resolveOpenUnit(requestedOpenUnit, pageRows);
                  const markedPage = pageCount > 1 ? pageIndex : undefined;
                  return pageRows.map((row, position) => (
                    <Fragment key={row.index}>
                      {/* The heads stand over a page's first collapsed card: its first, or
                          its second while the first is open. Both are rendered, and
                          styles.css slides between them on the cards' own state. */}
                      {showUnitLabels && position < 2 ? (
                        <UnitLabels oneFloorLayout={oneFloorLayout} pageIndex={markedPage} overSecondCard={position === 1} />
                      ) : null}
                      <UnitCard
                        row={row}
                        bindings={bindings}
                        footerHref={footerHref}
                        expanded={openUnit === row.index}
                        accordionName={`${islandId}-unit-accordion-${pageIndex}`}
                        hasFollowingRow={position < pageRows.length - 1}
                        canToggle={rows.length > 1}
                        oneFloorLayout={oneFloorLayout}
                        takeoversEnabled={takeoversEnabled}
                        pageIndex={markedPage}
                        onToggle={toggleUnit}
                        onOpenFloorplan={openFloorplan}
                      />
                    </Fragment>
                  ));
                })}
                {filteredRows.length === 0 ? (
                  <p className="rounded-control bg-background p-5 text-small leading-[1.4] text-ink/60">
                    {activeFilterCount > 0
                      ? "No residences match these filters."
                      : "No residences are currently available."}
                  </p>
                ) : null}
              </Slot.List>
            </div>

            {showControls && pageCount > 1 ? pages.map((_, pageIndex) => (
              <UnitPageNav
                key={unitPageTabId(pageIndex)}
                pageIndex={pageIndex}
                pageCount={pageCount}
                tabId={unitPageTabId}
                fieldId={`${islandId}-unit-page-field-${pageIndex}`}
                className={fade("delay-[240ms]")}
                onJump={showUnitPage}
              />
            )) : null}
          </div>

          <MarkerRegistry bindings={bindings} rows={rows} />

          {!takeoversEnabled && filterOpen ? (
            <div className="border-t border-divider pt-6">{filterPanel}</div>
          ) : (
            <Dialog.Root
              open={filterOpen}
              onOpenChange={(open) => { if (!open) closeFilters(); }}
              modal
            >
              <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/20" />
                <Dialog.Content
                  className="fixed inset-x-0 bottom-0 z-50 max-h-[85vh] w-full overflow-y-auto bg-background p-5 text-ink md:inset-auto md:max-h-none md:w-[26.875rem] md:rounded-control md:overflow-y-auto md:p-4 md:shadow-dropdown bp1440:!p-5"
                >
                  <Dialog.Title className="sr-only">Filter available residences</Dialog.Title>
                  {filterPanel}
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
          )}

          <FloorPlanDialog
            selection={floorplan}
            onChangePlan={changeFloorplanPlan}
            onClose={closeFloorplan}
          />
        </div>
      </div>
    </div>
  );
}
