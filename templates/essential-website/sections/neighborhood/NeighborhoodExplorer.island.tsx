"use client";

// The category panel and the map's frame: the accordion over the map from `lg` up, a
// carousel of category buttons with the open list laid over the map below it. It owns the
// panel's state and broadcasts it to NeighborhoodMap.island.tsx (./lib/map-events.ts).

import type { IslandEditor, SlotBindingMap } from "@homepages/concrete";
import { bindItems, Slot, useEditor } from "@homepages/concrete";
import { useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { AnimatedWords } from "@/components/AnimatedWords";
import { useNativeCarouselTrackpad } from "@/lib/carousel-trackpad";
import { useRevealPhase } from "@/lib/reveal-phase";
import artsCultureIcon from "./assets/arts-culture.svg";
import cafesRestaurantsIcon from "./assets/cafe-restaurant.svg";
import minusIcon from "./assets/minus.svg";
import parksIcon from "./assets/parks.svg";
import plusIcon from "./assets/plus.svg";
import publicTransportationIcon from "./assets/public-transportation.svg";
import shoppingIcon from "./assets/shopping.svg";
import { CategoryPlaceList } from "./components/CategoryPlaceList";
import {
  MAP_FAILURE_EVENT,
  MAP_POI_CLOSE_EVENT,
  MAP_POI_SELECTION_EVENT,
  MAP_STATE_EVENT,
  type MapFailureDetail,
  type MapStateDetail,
  type PoiCloseDetail,
  type PoiSelectionDetail,
} from "./lib/map-events";
import {
  clearActivePoi,
  closeNeighborhoodOverlays,
  INITIAL_NEIGHBORHOOD_STATE,
  isDesktopNeighborhoodLayout,
  NEIGHBORHOOD_DESKTOP_BREAKPOINT,
  openCategory,
  selectMapPoi,
  selectPoi,
  toggleCategoryDropdown,
  type NeighborhoodCategory,
  type NeighborhoodState,
} from "./lib/neighborhood-state";
import type { Neighborhood } from "./section";

export const editor = { live: true } satisfies IslandEditor;

/** The section's whole binding map — its islands render every one of its slots. */
type NeighborhoodBindings = SlotBindingMap<typeof Neighborhood.schema>;

const CATEGORIES = [
  { key: "cafes_restaurants", label: "Cafes & Restaurants", icon: cafesRestaurantsIcon },
  { key: "parks", label: "Parks", icon: parksIcon },
  { key: "arts_culture", label: "Arts & Culture", icon: artsCultureIcon },
  { key: "shopping", label: "Shopping", icon: shoppingIcon },
  { key: "public_transportation", label: "Public transportation", icon: publicTransportationIcon },
] as const satisfies ReadonlyArray<{ key: NeighborhoodCategory; label: string; icon: string }>;

export default function NeighborhoodExplorer({
  bindings,
  sectionId,
  mapHostId,
}: {
  bindings: NeighborhoodBindings;
  sectionId: string;
  mapHostId: string;
}): ReactNode {
  const rootRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const categoryButtonRefs = useRef<Partial<Record<NeighborhoodCategory, HTMLButtonElement | null>>>({});
  const [state, setState] = useState<NeighborhoodState>(INITIAL_NEIGHBORHOOD_STATE);
  const [mapFailed, setMapFailed] = useState(false);
  const [isDesktopLayout, setIsDesktopLayout] = useState(false);
  const [carouselScroll, setCarouselScroll] = useState(0);
  const reduceMotion = useReducedMotion() === true;
  const revealPhase = useRevealPhase(rootRef, reduceMotion);
  const { selection } = useEditor();

  // The served frame has every list closed; the accordion layout opens the first one.
  useLayoutEffect(() => {
    const media = window.matchMedia(`(min-width: ${NEIGHBORHOOD_DESKTOP_BREAKPOINT}px)`);
    const sync = (): void => {
      const accordionLayout = media.matches;
      setIsDesktopLayout(accordionLayout);
      setState((current) =>
        current.categoryDropdownOpen === accordionLayout ? current : { ...current, categoryDropdownOpen: accordionLayout },
      );
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const categoryRows = useMemo(
    () => ({
      cafes_restaurants: bindItems(bindings.cafes_restaurants),
      parks: bindItems(bindings.parks),
      arts_culture: bindItems(bindings.arts_culture),
      shopping: bindItems(bindings.shopping),
      public_transportation: bindItems(bindings.public_transportation),
    }),
    [bindings.arts_culture, bindings.cafes_restaurants, bindings.parks, bindings.public_transportation, bindings.shopping],
  );
  const activeRows = categoryRows[state.category];
  const availableCategories = useMemo(
    () => CATEGORIES.filter((category) => categoryRows[category.key].length > 0),
    [categoryRows],
  );
  useNativeCarouselTrackpad(carouselRef, availableCategories.length > 1);
  const activePoi = activeRows.find((row) => row.value.id === state.activePoiId)?.value ?? null;
  const latitude = bindings.property_latitude.value;
  const longitude = bindings.property_longitude.value;

  // An edit that removes the open place closes its card.
  useEffect(() => {
    if (state.activePoiId === null || activePoi !== null) return;
    setState((current) => (current.activePoiId === state.activePoiId ? { ...current, activePoiId: null } : current));
  }, [activePoi, state.activePoiId]);

  // An edit that empties the open category moves the panel to the first one with places.
  useEffect(() => {
    if (availableCategories.some((category) => category.key === state.category)) return;
    const firstCategory = availableCategories[0];
    if (!firstCategory) return;
    setState((current) => ({ ...current, category: firstCategory.key, activePoiId: null }));
  }, [availableCategories, state.category]);

  // Selecting a category's list in the editor opens it.
  useEffect(() => {
    if (selection?.kind !== "slot") return;
    const category = CATEGORIES.find((candidate) => candidate.key === selection.slotId);
    if (!category) return;
    setState((current) => openCategory(current, category.key));
  }, [selection]);

  useEffect(() => {
    const handlePoiSelection = (event: Event): void => {
      const detail = (event as CustomEvent<PoiSelectionDetail>).detail;
      if (detail?.sectionId !== sectionId) return;
      setState((current) =>
        selectMapPoi(current, detail.category, detail.poiId, isDesktopNeighborhoodLayout(window.innerWidth)),
      );
    };
    const handleMapFailure = (event: Event): void => {
      const detail = (event as CustomEvent<MapFailureDetail>).detail;
      if (detail?.sectionId !== sectionId) return;
      setMapFailed(detail.failed);
    };
    const handlePoiClose = (event: Event): void => {
      const detail = (event as CustomEvent<PoiCloseDetail>).detail;
      if (detail?.sectionId !== sectionId) return;
      setState(clearActivePoi);
    };
    window.addEventListener(MAP_POI_SELECTION_EVENT, handlePoiSelection);
    window.addEventListener(MAP_POI_CLOSE_EVENT, handlePoiClose);
    window.addEventListener(MAP_FAILURE_EVENT, handleMapFailure);
    return () => {
      window.removeEventListener(MAP_POI_SELECTION_EVENT, handlePoiSelection);
      window.removeEventListener(MAP_POI_CLOSE_EVENT, handlePoiClose);
      window.removeEventListener(MAP_FAILURE_EVENT, handleMapFailure);
    };
  }, [sectionId]);

  useEffect(() => {
    const detail: MapStateDetail = {
      sectionId,
      category: state.category,
      categoryDropdownOpen: state.categoryDropdownOpen,
      categoryFilterApplied: state.categoryFilterApplied,
      activePoiId: state.activePoiId,
      reduceMotion,
    };
    window.dispatchEvent(new CustomEvent(MAP_STATE_EVENT, { detail }));
  }, [reduceMotion, sectionId, state.activePoiId, state.category, state.categoryDropdownOpen, state.categoryFilterApplied]);

  useEffect(() => {
    if (!state.categoryDropdownOpen && !state.activePoiId) return undefined;
    const handleEscape = (event: globalThis.KeyboardEvent): void => {
      if (event.key !== "Escape") return;
      setState((current) => closeNeighborhoodOverlays(current));
      categoryButtonRefs.current[state.category]?.focus();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [state.activePoiId, state.category, state.categoryDropdownOpen]);

  const selectPlace = (category: NeighborhoodCategory, poiId: string): void => {
    setState((current) => selectPoi(current, poiId, isDesktopNeighborhoodLayout(window.innerWidth)));
    requestAnimationFrame(() => categoryButtonRefs.current[category]?.focus());
  };

  return (
    <div ref={rootRef} className="flex w-full flex-col gap-3 lg:gap-8 bp1440:gap-12">
      <div className="hidden lg:block bp1920:mx-auto bp1920:w-full bp1920:max-w-[95rem]">
        <div className="w-full max-w-[55.375rem]">
          <Slot.Text slot={bindings.section_title} as="h2" className="w-fit max-w-full font-medium leading-[1.2] max-bp1440:text-[2.5rem] max-bp1440:tracking-[-0.025rem] bp1440:text-[3.375rem] bp1440:tracking-[-0.03375rem]">
            <AnimatedWords value={bindings.section_title.value} phase={revealPhase} reduceMotion={reduceMotion} />
          </Slot.Text>
        </div>
      </div>

      <div className="relative flex w-full flex-col gap-3 lg:block bp1920:mx-auto bp1920:max-w-[120rem]">
        {/* `data-neighborhood-panel` is how the map island measures the panel its fit clears. */}
        <div data-neighborhood-panel className="relative z-30 flex flex-col gap-6 lg:absolute lg:bg-background lg:shadow-map-panel lg:left-4 lg:top-10 lg:w-[23.125rem] lg:gap-5 lg:px-4 lg:py-[1.125rem] bp1440:left-5 bp1440:top-[6.5rem] bp1440:w-[27.5rem] bp1440:gap-6 bp1440:px-5 bp1440:pb-5 bp1440:pt-6 bp1920:left-[11.25rem]">
          <div>
            <Slot.Text
              slot={bindings.headline}
              as="h2"
              hidden={!bindings.headline.present}
              className="w-fit max-w-full text-title font-medium leading-[1.2] tracking-[-0.0175rem] lg:leading-[1.4] lg:tracking-normal lg:text-[1.375rem] bp1440:text-[1.5rem]"
            >
              <AnimatedWords value={bindings.headline.value} phase={revealPhase} reduceMotion={reduceMotion} />
            </Slot.Text>
          </div>

          <div className="relative -mx-3 bp390:-mx-4 md:-mx-5 lg:mx-0">
            <div
              ref={carouselRef}
              hidden={availableCategories.length === 0}
              onScroll={(event) => setCarouselScroll(event.currentTarget.scrollLeft)}
              className="neighborhood-category-carousel relative z-32 flex h-14 items-start gap-2 overflow-x-auto overflow-y-hidden overscroll-contain px-3 pb-2 bp390:px-4 md:px-5 lg:mb-0 lg:h-auto lg:flex-col lg:gap-3 lg:overflow-x-hidden lg:overflow-y-auto lg:p-0 lg:max-h-123.5 bp1440:max-h-133"
              aria-label="Neighborhood categories"
            >
              {CATEGORIES.map((category) => {
                const categoryBinding = bindings[category.key];
                const rows = categoryRows[category.key];
                const open = state.category === category.key && state.categoryDropdownOpen;
                const panelId = `neighborhood-${category.key}-places`;
                const buttonId = `neighborhood-${category.key}-control`;

                if (rows.length === 0) {
                  return <Slot.List key={category.key} slot={categoryBinding} as="div" className="sr-only" aria-hidden="true" />;
                }

                return (
                  <Slot.List
                    key={category.key}
                    slot={categoryBinding}
                    as="div"
                    className="flex w-[15.625rem] shrink-0 flex-col md:w-[21.125rem] lg:w-full"
                  >
                    <button
                      ref={(node) => {
                        categoryButtonRefs.current[category.key] = node;
                      }}
                      id={buttonId}
                      type="button"
                      aria-controls={panelId}
                      aria-expanded={open}
                      onClick={(event) => {
                        setState((current) =>
                          current.category === category.key ? toggleCategoryDropdown(current) : openCategory(current, category.key),
                        );
                        const track = event.currentTarget.closest<HTMLElement>('[aria-label="Neighborhood categories"]');
                        track?.scrollTo({
                          left: event.currentTarget.offsetLeft - Number.parseFloat(getComputedStyle(track).paddingLeft),
                          behavior: reduceMotion ? "auto" : "smooth",
                        });
                      }}
                      className="flex w-full shrink-0 items-center justify-between rounded-none bg-surface text-left font-medium leading-[1.4] outline-none transition-colors hover:bg-divider focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink max-bp1440:h-12 max-bp1440:px-4 max-bp1440:text-small bp1440:h-14 bp1440:px-5 bp1440:text-base"
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <img src={category.icon} alt="" aria-hidden="true" className="size-6 shrink-0" />
                        <span className="min-w-0">
                          <AnimatedWords value={category.label} phase={revealPhase} reduceMotion={reduceMotion} />
                        </span>
                      </span>
                      <img src={open ? minusIcon : plusIcon} alt="" aria-hidden="true" className="size-6 shrink-0" />
                    </button>
                    {isDesktopLayout ? (
                      <CategoryPlaceList
                        rows={rows}
                        panelId={panelId}
                        labelledBy={buttonId}
                        open={open}
                        collapsible
                        reduceMotion={reduceMotion}
                        category={category.key}
                        onSelect={selectPlace}
                      />
                    ) : null}
                  </Slot.List>
                );
              })}
            </div>
            {/* Below `lg` the open list sits outside the scrolling track (whose overflow
                would clip it) and follows the track's scroll by transform. */}
            {!isDesktopLayout && availableCategories.length > 0 ? (
              <div className="pointer-events-none absolute top-12 left-0 z-[31]">
                <div className="flex gap-2 px-3 bp390:px-4 md:px-5" style={{ transform: `translate3d(${-carouselScroll}px, 0, 0)` }}>
                  {CATEGORIES.map((category) => {
                    const rows = categoryRows[category.key];
                    if (rows.length === 0) return null;
                    const open = state.category === category.key && state.categoryDropdownOpen;
                    return (
                      <div key={category.key} className={`w-[15.625rem] shrink-0 md:w-[21.125rem] ${open ? "pointer-events-auto" : ""}`}>
                        {open ? (
                          <CategoryPlaceList
                            rows={rows}
                            panelId={`neighborhood-${category.key}-places`}
                            labelledBy={`neighborhood-${category.key}-control`}
                            open
                            collapsible={false}
                            reduceMotion={reduceMotion}
                            category={category.key}
                            onSelect={selectPlace}
                          />
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="relative z-10 aspect-[296/522] w-full overflow-hidden bg-surface bp390:aspect-[359/630] bp425:aspect-[393/700] bp512:aspect-[3/5] md:aspect-[364/451] lg:aspect-auto lg:h-[41.25rem] bp1440:h-[52.6875rem]">
          <div className="absolute inset-0">
            {/* The map island mounts Mapbox here. It may hydrate after this island's first
                broadcast, so it reads the current state off these attributes first. */}
            <div
              id={mapHostId}
              data-neighborhood-category={state.category}
              data-neighborhood-category-open={state.categoryDropdownOpen ? "true" : "false"}
              data-neighborhood-category-filter-applied={state.categoryFilterApplied ? "true" : "false"}
              data-neighborhood-active-poi={state.activePoiId ?? ""}
              data-neighborhood-reduce-motion={reduceMotion ? "true" : "false"}
              className="neighborhood-map size-full"
              aria-label="Interactive neighborhood map"
            />
          </div>
          {latitude == null || longitude == null || mapFailed ? (
            <div className="absolute inset-0 flex items-center justify-center bg-surface p-6 text-center text-small leading-[1.4]">
              The neighborhood map is temporarily unavailable. Use the category lists to explore nearby places.
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
