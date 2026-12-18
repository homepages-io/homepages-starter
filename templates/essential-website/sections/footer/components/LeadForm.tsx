"use client";

// The footer's lead form. A component of the band's island, not an island of its own: its
// labels reveal on the band's phase. A unit chosen elsewhere on the page arrives through
// @/lib/unit-interest (available-units dispatches it), as an event or, before this form
// mounted, as a data attribute on the footer section.

import { bindItems, type SlotBindingMap } from "@homepages/concrete";
import { submitLead } from "@homepages/concrete/browser";
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";

import { fieldText } from "@/lib/form-field";
import type { RevealPhase } from "@/lib/reveal-phase";
import { soleUnitLabel, UNIT_INTEREST_DATASET_KEY, UNIT_INTEREST_EVENT } from "@/lib/unit-interest";
import checkIcon from "../assets/check.svg";
import { FIELD_CLASS } from "../lib/form-classes";
import { INITIAL_UNIT_LISTBOX_STATE, selectUnitByLabel, unitLabel, type UnitListboxState } from "../lib/unit-listbox";
import type { Footer } from "../section";
import { AnimatedChromeText } from "./AnimatedChromeText";
import { UnitListbox } from "./UnitListbox";

type UnitOptions = SlotBindingMap<typeof Footer.schema>["unit_options"];
type AdvisorRole = "Potential Seller" | "Potential Buyer" | "Real Estate Agent";
type SubmissionStatus = "idle" | "sending" | "done" | "error";

const PRIMARY_BUTTON_CLASS =
  "flex h-11 w-full items-center justify-center rounded-control bg-surface px-6 text-small font-medium leading-none text-ink hover:bg-surface-hover focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-muted disabled:cursor-not-allowed disabled:opacity-40 max-lg:leading-normal bp1440:h-12 bp1440:text-base bp1440:leading-none";
const CHECKBOX_BOX_CLASS =
  "grid size-6 shrink-0 place-items-center rounded-control bg-background/10 group-hover:bg-background/30 group-focus-within:bg-background/10";
const CHECKBOX_FOCUS_WRAP_CLASS =
  "inline-flex size-[1.875rem] shrink-0 items-center justify-center rounded-[0.4375rem] border border-transparent p-0.5 has-[:focus-visible]:border-background/60";
const FORM_PANEL_CLASS =
  "flex w-full flex-col gap-4 bg-background/[0.04] p-4 md:p-5 lg:col-start-2 lg:row-start-1 lg:row-span-3 lg:w-[clamp(30.1875rem,calc(55.078125vw-5.0625rem),39rem)] lg:gap-6 bp1440:w-[47.0625rem] bp1440:gap-12 bp1440:px-12 bp1440:pb-12 bp1440:pt-10";

function RoleCheckbox({ checked, onChange, label }: {
  checked: boolean;
  onChange: () => void;
  label: string;
}): ReactNode {
  return (
    <label className="group flex cursor-pointer items-center gap-3 text-small leading-[1.4] text-surface">
      <span className={CHECKBOX_FOCUS_WRAP_CLASS}>
        <span className={CHECKBOX_BOX_CLASS}>
          <input type="checkbox" checked={checked} className="sr-only" onChange={onChange} />
          <img src={checkIcon} alt="" aria-hidden="true" className={checked ? "size-4" : "hidden"} />
        </span>
      </span>
      {label}
    </label>
  );
}

export function LeadForm({ unitOptions, phase, reduceMotion, sectionId }: {
  unitOptions: UnitOptions;
  phase: RevealPhase;
  reduceMotion: boolean;
  sectionId: string;
}): ReactNode {
  const [roles, setRoles] = useState<AdvisorRole[]>([]);
  const [status, setStatus] = useState<SubmissionStatus>("idle");
  const [error, setError] = useState("");
  const [listbox, setListbox] = useState<UnitListboxState>(INITIAL_UNIT_LISTBOX_STATE);
  const units = bindItems(unitOptions);
  const unitLabels = units.map((item) => item.name.value);
  // Read by the listener, which subscribes once per section.
  const unitLabelsRef = useRef(unitLabels);
  unitLabelsRef.current = unitLabels;

  useEffect(() => {
    function applyLabel(label: string | undefined): void {
      if (!label) return;
      setListbox((current) => selectUnitByLabel(current, unitLabelsRef.current, label));
    }

    applyLabel(document.getElementById(sectionId)?.dataset[UNIT_INTEREST_DATASET_KEY]);

    function handleInterest(event: Event): void {
      applyLabel((event as CustomEvent<{ unitLabel?: string }>).detail?.unitLabel);
    }

    window.addEventListener(UNIT_INTEREST_EVENT, handleInterest);
    return () => window.removeEventListener(UNIT_INTEREST_EVENT, handleInterest);
  }, [sectionId]);

  // The listbox draws for two or more units; a one-unit property sends its unit unasked.
  const asksUnit = units.length > 1;
  const chosenUnit = listbox.selectedIndex === null
    ? ""
    : unitLabel(units[listbox.selectedIndex]?.name.value || "", listbox.selectedIndex);
  const selectedUnit = asksUnit ? chosenUnit : soleUnitLabel(units.map((item) => unitLabel(item.name.value, item.index)));

  function toggleRole(role: AdvisorRole): void {
    setRoles((current) =>
      current.includes(role) ? current.filter((item) => item !== role) : [...current, role],
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setStatus("sending");
    setError("");
    const result = await submitLead({
      name: fieldText(data, "name"),
      email: fieldText(data, "email"),
      phone: fieldText(data, "phone"),
      extra: {
        lead_intent: "advisor-conversation",
        roles: roles.join(", "),
        unit: selectedUnit,
      },
    });
    if (result.ok) {
      setStatus("done");
      return;
    }
    setError(result.message);
    setStatus("error");
  }

  if (status === "done") {
    return (
      <div className={FORM_PANEL_CLASS}>
        <p className="text-base leading-[1.4] text-surface">Thank you. An advisor will be in touch soon.</p>
      </div>
    );
  }

  return (
    <form data-tr-lead-form className={FORM_PANEL_CLASS} onSubmit={(event) => void submit(event)}>
      <div className="flex w-full flex-col gap-8">
        <fieldset className="flex w-full flex-col">
          <legend className="mb-[1.125rem] text-base font-medium leading-[1.4] text-surface lg:mb-5 lg:text-[1.125rem] bp1440:mb-6 bp1440:text-[1.25rem]">
            <AnimatedChromeText as="span" value="Which best describes you?" phase={phase} reduceMotion={reduceMotion} />
          </legend>
          <div className="flex w-full flex-col items-start gap-3 md:flex-row md:gap-16 lg:flex-col lg:gap-3 bp1440:h-6 bp1440:flex-row bp1440:items-center bp1440:gap-8">
            <div className="flex w-full flex-col items-start gap-3 bp390:w-[19.5625rem] bp390:flex-row bp390:justify-between bp512:w-[22.5rem] md:shrink-0 md:justify-start md:gap-16 lg:w-full lg:gap-[4.5rem] bp1440:w-auto bp1440:gap-8">
              <RoleCheckbox
                label="Potential Seller"
                checked={roles.includes("Potential Seller")}
                onChange={() => toggleRole("Potential Seller")}
              />
              <RoleCheckbox
                label="Potential Buyer"
                checked={roles.includes("Potential Buyer")}
                onChange={() => toggleRole("Potential Buyer")}
              />
            </div>
            <RoleCheckbox
              label="Real Estate Agent"
              checked={roles.includes("Real Estate Agent")}
              onChange={() => toggleRole("Real Estate Agent")}
            />
          </div>
        </fieldset>

        <div className="flex w-full flex-col gap-[1.125rem] lg:gap-5 bp1440:gap-6">
          <h3 className="text-base font-medium leading-[1.4] text-surface lg:text-[1.125rem] bp1440:text-[1.25rem]">
            <AnimatedChromeText as="span" value="How can we reach you?" phase={phase} reduceMotion={reduceMotion} />
          </h3>
          <div className="flex w-full flex-col gap-2 bp1440:gap-3">
            <label className="sr-only" htmlFor="footer-name">Full name</label>
            <input id="footer-name" name="name" required autoComplete="name" placeholder="Full name" className={FIELD_CLASS} />
            {asksUnit ? (
              <UnitListbox unitOptions={unitOptions} state={listbox} onChange={setListbox} listId={`${sectionId}-unit-options`} />
            ) : null}
            <label className="sr-only" htmlFor="footer-email">Email</label>
            <input id="footer-email" name="email" type="email" required autoComplete="email" placeholder="Email" className={FIELD_CLASS} />
            <label className="sr-only" htmlFor="footer-phone">Phone number</label>
            <input id="footer-phone" name="phone" type="tel" required autoComplete="tel" placeholder="Phone number" className={FIELD_CLASS} />
          </div>
        </div>
      </div>

      <button type="submit" disabled={status === "sending"} className={PRIMARY_BUTTON_CLASS}>
        {status === "sending" ? "Sending…" : "Submit"}
      </button>
      {status === "error" ? <p role="alert" className="text-small text-surface">{error}</p> : null}
    </form>
  );
}
