"use client";

// The sticky bar and the contact dialog it opens: a choice view, then the advisor or the
// visit form with its picker. Handlers reach the client components below as named
// functions: `islands/serializable-props` reads an inline arrow there as an island prop.

import { bindItems, type IslandEditor, Slot, type SlotBindingMap } from "@homepages/concrete";
import { type ReactNode, type RefObject, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import calendarIcon from "./assets/calendar.svg";
import emailContactIcon from "./assets/email-contact.svg";
import emailIcon from "./assets/email.svg";
import { AdvisorForm } from "./components/AdvisorForm";
import { AgentCard } from "./components/AgentCard";
import { ChoiceCard } from "./components/ChoiceCard";
import { ModalHeader } from "./components/ModalHeader";
import { type SheetAnchorRefs, type SheetKind, SelectionSheet } from "./components/SelectionSheet";
import { VisitForm } from "./components/VisitForm";
import { soleUnitLabel } from "@/lib/unit-interest";
import { abbreviateStreet } from "./lib/abbreviate-street";
import { trapFocus } from "./lib/trap-focus";
import type { Header } from "./section";

export const editor = { live: false } satisfies IslandEditor;

type HeaderBindings = SlotBindingMap<typeof Header.schema>;
type ModalView = "choice" | "advisor" | "visit";

const CONTACT_CTA_LABEL = "I’m interested";
const MOBILE_QUERY = "(max-width: 1023px)";
const VIEW_CLASS =
  "flex min-h-(--modal-viewport-height) w-full flex-col gap-6 px-3 py-5 bp390:px-4 bp390:py-6 md:px-5 lg:min-h-0 lg:gap-8 lg:px-12 lg:py-10";
const VIEW_TITLE_CLASS = "bp1440:max-w-[30.3125rem]";
const VIEW_COPY_CLASS = "lg:max-w-110 bp1920:max-w-[26.3125rem]";

/**
 * Below `lg`, keeps the open dialog on the visual viewport (iOS Safari shrinks only that
 * when the keyboard opens) as `--modal-viewport-height`/`-top` on the dialog, scrolls the
 * focused field into it, and locks the page; from `lg` it only locks. The two properties'
 * defaults sit in ./styles.css, so removing them restores the CSS box.
 */
function useModalViewport(
  open: boolean,
  dialogRef: RefObject<HTMLDivElement | null>,
  scrollRef: RefObject<HTMLDivElement | null>,
): void {
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const scroller = scrollRef.current;
    if (!open || !dialog || !scroller) return undefined;
    const viewport = window.visualViewport;
    const mobile = window.matchMedia(MOBILE_QUERY);
    let restoreBody: (() => void) | undefined;

    function syncViewport(): void {
      if (!dialog || !scroller || !viewport || !mobile.matches) return;
      dialog.style.setProperty("--modal-viewport-height", `${viewport.height}px`);
      dialog.style.setProperty("--modal-viewport-top", `${viewport.offsetTop}px`);
      const field = document.activeElement;
      if (!(field instanceof HTMLElement) || !scroller.contains(field)
        || !field.matches("input:not([type=checkbox]):not([type=hidden]), textarea")) return;
      const box = field.getBoundingClientRect();
      const top = viewport.offsetTop + 16;
      const bottom = viewport.offsetTop + viewport.height - 16;
      if (box.bottom > bottom) scroller.scrollTop += box.bottom - bottom;
      else if (box.top < top) scroller.scrollTop -= top - box.top;
    }

    function applyMode(): void {
      restoreBody?.();
      restoreBody = undefined;
      if (!dialog) return;
      dialog.style.removeProperty("--modal-viewport-height");
      dialog.style.removeProperty("--modal-viewport-top");
      const body = document.body;
      const previous = {
        overflow: body.style.overflow,
        position: body.style.position,
        top: body.style.top,
        left: body.style.left,
        width: body.style.width,
      };
      const { scrollX, scrollY } = window;
      const fixed = mobile.matches;
      body.style.overflow = "hidden";
      // Safari can pan an overflow-hidden body when focusing an input; pin the page in place.
      if (fixed) Object.assign(body.style, {
        position: "fixed", top: `${-scrollY}px`, left: `${-scrollX}px`, width: "100%",
      });
      restoreBody = () => {
        Object.assign(body.style, previous);
        if (fixed) window.scrollTo({ left: scrollX, top: scrollY, behavior: "instant" });
      };
      syncViewport();
    }

    applyMode();
    mobile.addEventListener("change", applyMode);
    viewport?.addEventListener("resize", syncViewport);
    viewport?.addEventListener("scroll", syncViewport);
    dialog.addEventListener("focusin", syncViewport);
    return () => {
      mobile.removeEventListener("change", applyMode);
      viewport?.removeEventListener("resize", syncViewport);
      viewport?.removeEventListener("scroll", syncViewport);
      dialog.removeEventListener("focusin", syncViewport);
      dialog.style.removeProperty("--modal-viewport-height");
      dialog.style.removeProperty("--modal-viewport-top");
      restoreBody?.();
    };
  }, [open, dialogRef, scrollRef]);
}

export default function ContactFlow({ bindings }: { bindings: HeaderBindings }): ReactNode {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<ModalView>("choice");
  const [sheet, setSheet] = useState<SheetKind | null>(null);
  const [visitDate, setVisitDate] = useState("");
  const [visitTime, setVisitTime] = useState("");
  const [visitUnit, setVisitUnit] = useState("");
  const unitLabels = bindItems(bindings.unit_options).map((item) => item.name.value || `Unit ${item.index + 1}`);
  // Bumped on close so each opening mounts fresh forms.
  const [session, setSession] = useState(0);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const dateAnchorRef = useRef<HTMLButtonElement>(null);
  const timeAnchorRef = useRef<HTMLButtonElement>(null);
  const unitAnchorRef = useRef<HTMLButtonElement>(null);
  const sheetAnchorRefs = useMemo<SheetAnchorRefs>(
    () => ({ date: dateAnchorRef, time: timeAnchorRef, unit: unitAnchorRef }),
    [],
  );

  function closeModal(): void {
    setSheet(null);
    setOpen(false);
    setView("choice");
    setVisitDate("");
    setVisitTime("");
    setVisitUnit("");
    setSession((current) => current + 1);
  }

  function showVisit(): void {
    setView("visit");
  }

  function showAdvisor(): void {
    setView("advisor");
  }

  function closeSheet(): void {
    setSheet(null);
  }

  function chooseSheetValue(kind: SheetKind, value: string): void {
    if (kind === "date") setVisitDate(value);
    if (kind === "time") setVisitTime(value);
    if (kind === "unit") setVisitUnit(value);
  }

  useModalViewport(open, dialogRef, scrollRef);

  useEffect(() => {
    if (!open) return undefined;
    const closeButton = dialogRef.current?.querySelector<HTMLButtonElement>("[data-modal-close]");
    closeButton?.focus({ preventScroll: true });
    return () => {
      triggerRef.current?.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (!open) return;
      if (event.key === "Escape") {
        if (sheet !== null) setSheet(null);
        else closeModal();
        return;
      }
      trapFocus(event, dialogRef.current);
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, sheet]);

  return (
    <>
      <header className="flex h-17 w-full items-center justify-between bg-background px-3 bp390:h-17.5 bp390:px-4 md:px-5 lg:px-4 bp1440:h-20 bp1440:!px-5 bp1920:!px-0">
        <div className="flex w-full items-center justify-between bp1920:max-w-[95rem] bp1920:mx-auto">
          {/* The street-and-city lockup degrades in three steps, each only when the one
              before still does not fit: the city drops whole, then (below `md`) the street
              takes its USPS abbreviations, then the street ellipsizes once at its end.
              Fit is the lockup's own wrapping (./styles.css), so no JS measures it. */}
          <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)] text-logo leading-none bp1920:text-[1.6625rem] bp1920:tracking-[-0.016625rem]">
            <p aria-hidden="true" className="header-street-fallback col-start-1 row-start-1 font-medium text-ink">
              <span className="md:hidden">{abbreviateStreet(bindings.property_identity.property_street.value)}</span>
              <span className="max-md:hidden">{bindings.property_identity.property_street.value}</span>
            </p>
            <Slot.Object slot={bindings.property_identity} as="p" className="header-lockup col-start-1 row-start-1 w-fit max-w-full">
              <Slot.Text slot={bindings.property_identity.property_street} as="span" className="shrink-0 bg-background font-medium text-ink" />
              <Slot.Text slot={bindings.property_identity.property_city} as="span" className="ml-1 shrink-0 font-normal text-ink/40" />
            </Slot.Object>
          </div>
          <div className="flex items-center">
            <button
              ref={triggerRef}
              type="button"
              aria-label={CONTACT_CTA_LABEL}
              aria-haspopup="dialog"
              aria-expanded={open}
              className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-control bg-ink hover:bg-ink/80 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink bp425:flex bp425:h-10 bp425:w-35.75 bp425:items-center bp425:justify-center bp425:px-6 bp425:text-small bp425:font-medium bp425:text-background bp425:whitespace-nowrap"
              onClick={() => setOpen(true)}
            >
              <span className="hidden bp425:inline">{CONTACT_CTA_LABEL}</span>
              <span className="grid size-6 place-items-center bp425:hidden">
                <img src={emailContactIcon} alt="" className="h-[0.9375rem] w-[1.1875rem]" />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div
        ref={dialogRef}
        hidden={!open}
        data-contact-dialog
        role="dialog"
        aria-modal="true"
        aria-label="Contact options"
        className="fixed inset-0 z-50 h-lvh w-screen overflow-hidden bg-background lg:flex lg:h-dvh lg:items-stretch lg:bg-transparent lg:p-4 bp1440:p-5"
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close contact dialog"
          data-modal-backdrop
          className="hidden lg:absolute lg:inset-0 lg:block lg:bg-ink/60 lg:backdrop-blur-[0.625rem]"
          onClick={closeModal}
        />

        {/* Keep the backdrop full-height behind Safari's translucent controls; only the form follows the keyboard. */}
        <div
          ref={scrollRef}
          data-contact-scroll
          className={`relative max-lg:top-(--modal-viewport-top) max-lg:h-(--modal-viewport-height) max-lg:overflow-y-auto max-lg:overscroll-y-contain lg:ml-auto lg:flex lg:h-full lg:max-w-full lg:flex-col lg:bg-background lg:w-140 bp1440:h-full bp1440:w-[41.9375rem] bp1440:shrink-0 ${sheet ? "lg:overflow-visible" : "lg:overflow-y-auto"}`}
        >
          <section hidden={view !== "choice"} className={VIEW_CLASS}>
            <ModalHeader
              title="How would you like to connect?"
              description="Select an option below to continue."
              onClose={closeModal}
              contentClassName={VIEW_COPY_CLASS}
              titleClassName={VIEW_TITLE_CLASS}
            />
            <div className="flex w-full flex-col gap-3">
              <ChoiceCard
                icon={calendarIcon}
                title="Schedule a visit"
                description="Choose a date and time to see the property in person."
                onClick={showVisit}
              />
              <ChoiceCard
                icon={emailIcon}
                title="Contact the listing agent"
                description="Leave your details and the listing agent will get back to you."
                onClick={showAdvisor}
              />
            </div>
          </section>

          <section hidden={view !== "advisor"} className={`${VIEW_CLASS} pb-3 bp390:py-6 bp1920:h-full`}>
            <div className="flex flex-col gap-4.5 lg:gap-5">
              <ModalHeader
                title="Get in touch with the listing agent"
                description="Add your details below and we’ll be in touch."
                onClose={closeModal}
                contentClassName="lg:max-w-108 bp1440:max-w-[33.3125rem]"
                titleClassName={VIEW_TITLE_CLASS}
              />
              <AgentCard agent={bindings.listing_agent} />
            </div>
            <AdvisorForm key={`advisor-${session}`} onClose={closeModal} />
          </section>

          <section hidden={view !== "visit"} className={VIEW_CLASS}>
            <div className="flex flex-col gap-5">
              <ModalHeader
                title="When would you like to visit?"
                description="Tell us when suits and we’ll confirm the details."
                onClose={closeModal}
                contentClassName={VIEW_COPY_CLASS}
                titleClassName={VIEW_TITLE_CLASS}
              />
              <AgentCard agent={bindings.listing_agent} />
            </div>
            <VisitForm
              key={`visit-${session}`}
              date={visitDate}
              time={visitTime}
              unit={unitLabels.length > 1 ? visitUnit : soleUnitLabel(unitLabels)}
              asksUnit={unitLabels.length > 1}
              openSheet={setSheet}
              activeSheet={sheet}
              onClose={closeModal}
              anchorRefs={sheetAnchorRefs}
            />
          </section>

          <SelectionSheet
            sheet={sheet}
            unitOptions={bindings.unit_options}
            anchorRefs={sheetAnchorRefs}
            onChoose={chooseSheetValue}
            onDismiss={closeSheet}
          />
        </div>
      </div>
    </>
  );
}
