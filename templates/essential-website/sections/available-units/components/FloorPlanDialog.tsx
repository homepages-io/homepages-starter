"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Image } from "@homepages/concrete";
import { useCallback, useRef, type ReactNode } from "react";

import closeIcon from "@/assets/close.svg";
import { attachFloorplanZoom } from "../lib/floor-plan-zoom";
import { floorLabel, planAlt, planImage, unitPlans } from "../lib/floor-plans";
import type { UnitRow } from "../UnitBrowser.island";

/** The fullscreen floor-plan takeover: one plan, pan and zoom, a tab per floor. */
export function FloorPlanDialog({
  selection,
  onChangePlan,
  onClose,
}: {
  selection: { row: UnitRow; plan: number } | null;
  onChangePlan: (plan: number) => void;
  onClose: () => void;
}): ReactNode {
  const cleanupZoom = useRef<(() => void) | null>(null);
  // The viewport remounts per plan (its key), so each plan starts unzoomed.
  const setViewport = useCallback((element: HTMLDivElement | null): void => {
    cleanupZoom.current?.();
    cleanupZoom.current = null;
    const surface = element?.querySelector<HTMLElement>("[data-floorplan-surface]");
    if (element && surface) cleanupZoom.current = attachFloorplanZoom(element, surface);
  }, []);
  const plans = selection ? unitPlans(selection.row.value.floor_plans) : [];
  const activePlan = selection ? plans[selection.plan] : undefined;

  return (
    <Dialog.Root open={selection !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-white bp1440:bg-ink/60" />
        <Dialog.Content
          className="fixed inset-0 z-[70] flex flex-col overflow-hidden bg-white px-3 pb-5 pt-5 text-ink outline-none bp390:px-4 bp512:pt-6 lg:p-4 bp1440:!inset-x-5 bp1440:!p-5 bp1920:!inset-x-[12.5rem]"
        >
          <div className="flex h-[1.8125rem] items-center justify-between gap-3 lg:absolute lg:right-4 lg:top-4 lg:z-10 lg:h-6">
            <Dialog.Title className="truncate text-subtitle font-medium leading-[1.3] lg:hidden">
              Floor plan
            </Dialog.Title>
            <Dialog.Close type="button" aria-label="Close floor plan" className="grid size-6 place-items-center rounded-control focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink">
              <img src={closeIcon} alt="" aria-hidden="true" className="size-6" />
            </Dialog.Close>
          </div>

          <div
            key={`${selection?.row.index}:${selection?.plan}`}
            ref={setViewport}
            role="region"
            aria-label="Zoomable floor plan"
            aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight + - 0 Home"
            tabIndex={0}
            className="relative my-6 min-h-0 flex-1 touch-none overflow-hidden overscroll-none bg-white outline-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-[-0.25rem] focus-visible:outline-ink lg:order-2 lg:my-0"
          >
            {activePlan ? (
              <div
                data-floorplan-surface=""
                className="pointer-events-none absolute inset-0 size-full origin-top-left select-none will-change-transform [&_img]:pointer-events-none [&_img]:select-none"
                onDragStart={(event) => event.preventDefault()}
              >
                <Image value={planImage(activePlan)} alt={planAlt(activePlan)} fit="contain" sizes="100vw" className="size-full bg-white object-contain" />
              </div>
            ) : null}
          </div>

          {plans.length > 1 ? (
            <div className="flex h-[3.25rem] max-w-full shrink-0 items-center justify-center gap-1 rounded-control bg-surface p-1 lg:order-first lg:w-fit lg:justify-start lg:bg-background">
              {plans.map((plan, index) => (
                <button
                  key={`${plan.image.url}-${index}`}
                  type="button"
                  onClick={() => onChangePlan(index)}
                  aria-pressed={selection?.plan === index}
                  className={`h-11 min-w-0 flex-1 rounded-[0.125rem] px-3 text-small transition-colors hover:bg-divider focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-muted lg:flex-initial ${selection?.plan === index ? "bg-divider text-ink" : "bg-background text-ink"}`}
                >
                  <span className="block truncate">{floorLabel(plan, index)}</span>
                </button>
              ))}
            </div>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
