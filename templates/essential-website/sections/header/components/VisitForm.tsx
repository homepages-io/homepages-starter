"use client";

import { submitLead } from "@homepages/concrete/browser";
import { type FormEvent, type ReactNode, type RefObject, useState } from "react";

import arrowIcon from "@/assets/arrow.svg";
import { FIELD_CLASS, PRIMARY_BUTTON_CLASS } from "../lib/form-classes";
import { fieldText } from "@/lib/form-field";
import { formatVisitDate, formatVisitTime } from "../lib/visit-schedule";
import type { SheetAnchorRefs, SheetKind } from "./SelectionSheet";
import { SuccessMessage } from "./SuccessMessage";

type SubmissionStatus = "idle" | "sending" | "done" | "error";

function DropdownButton({ label, selected, open = false, onClick, className, buttonRef }: {
  label: string;
  selected: boolean;
  open?: boolean;
  onClick: () => void;
  className?: string;
  buttonRef?: RefObject<HTMLButtonElement | null>;
}): ReactNode {
  return (
    <button
      ref={buttonRef}
      type="button"
      aria-haspopup="listbox"
      aria-expanded={open}
      className={`flex h-11 w-full cursor-pointer items-center justify-between rounded-control border bg-surface px-4 text-left text-small outline-none hover:bg-divider focus-visible:border-beige-3 focus-visible:outline-none bp1440:h-12 lg:px-5 ${open ? "border-beige-3" : "border-transparent"} ${className ?? ""}`}
      onClick={onClick}
    >
      <span className={selected ? "text-ink" : "text-ink/40"}>{label}</span>
      <span className="grid size-6 shrink-0 place-items-center">
        <img src={arrowIcon} alt="" aria-hidden="true" className={`h-[0.4375rem] w-3 ${open ? "rotate-180" : ""}`} />
      </span>
    </button>
  );
}

/**
 * The "schedule a visit" lead form. Date, time and unit are the dialog's state, chosen in
 * the selection sheet each dropdown opens (`anchorRefs` place it on desktop). The unit
 * dropdown draws only when `asksUnit` (two or more units); otherwise `unit` is the one
 * unit, or `""` when there is none, and is sent unasked.
 */
export function VisitForm({ date, time, unit, asksUnit, openSheet, activeSheet, onClose, anchorRefs }: {
  date: string;
  time: string;
  unit: string;
  asksUnit: boolean;
  openSheet: (sheet: SheetKind) => void;
  activeSheet: SheetKind | null;
  onClose: () => void;
  anchorRefs: SheetAnchorRefs;
}): ReactNode {
  const [status, setStatus] = useState<SubmissionStatus>("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!date || !time || (asksUnit && !unit)) {
      setError(asksUnit ? "Please select a date, time, and unit." : "Please select a date and time.");
      setStatus("error");
      return;
    }
    const data = new FormData(event.currentTarget);
    setStatus("sending");
    setError("");
    const result = await submitLead({
      name: fieldText(data, "name"),
      email: fieldText(data, "email"),
      phone: fieldText(data, "phone"),
      extra: {
        lead_intent: "property-visit",
        visit_date: date,
        visit_time: time,
        unit,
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
    return <SuccessMessage message="Your visit request was received. We’ll confirm the details with you soon." onClose={onClose} />;
  }

  return (
    <form data-tr-lead-form className="flex w-full flex-col gap-6 bp1440:gap-8" onSubmit={(event) => void submit(event)}>
      <div className="flex flex-col gap-2 bp1440:gap-3">
        <label className="sr-only" htmlFor="visit-name">Full Name</label>
        <input id="visit-name" name="name" required autoComplete="name" placeholder="Full Name" className={FIELD_CLASS} />
        <label className="sr-only" htmlFor="visit-email">Email</label>
        <input id="visit-email" name="email" type="email" required autoComplete="email" placeholder="Email" className={FIELD_CLASS} />
        <label className="sr-only" htmlFor="visit-phone">Phone number</label>
        <input id="visit-phone" name="phone" type="tel" required autoComplete="tel" placeholder="Phone number" className={FIELD_CLASS} />
        <div className="flex w-full flex-col gap-2 bp390:flex-row bp1440:gap-3">
          <DropdownButton
            label={date ? formatVisitDate(date) : "Select a date"}
            selected={Boolean(date)}
            open={activeSheet === "date"}
            onClick={() => openSheet("date")}
            className="bp390:min-w-0 bp390:flex-1"
            buttonRef={anchorRefs.date}
          />
          <DropdownButton
            label={time ? formatVisitTime(time) : "Select a time"}
            selected={Boolean(time)}
            open={activeSheet === "time"}
            onClick={() => openSheet("time")}
            className="bp390:min-w-0 bp390:flex-1"
            buttonRef={anchorRefs.time}
          />
        </div>
        {asksUnit ? (
          <DropdownButton
            label={unit || "Select a unit"}
            selected={Boolean(unit)}
            open={activeSheet === "unit"}
            onClick={() => openSheet("unit")}
            buttonRef={anchorRefs.unit}
          />
        ) : null}
      </div>
      <button type="submit" disabled={status === "sending"} className={PRIMARY_BUTTON_CLASS}>
        {status === "sending" ? "Sending…" : "Request visit"}
      </button>
      {status === "error" ? <p role="alert" className="text-small text-ink">{error}</p> : null}
      <input type="hidden" name="visit_date" value={date} />
      <input type="hidden" name="visit_time" value={time} />
      <input type="hidden" name="unit" value={unit} />
    </form>
  );
}
