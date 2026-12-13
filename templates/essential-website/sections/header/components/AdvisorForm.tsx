"use client";

import { submitLead } from "@homepages/concrete/browser";
import { type FormEvent, type ReactNode, useEffect, useState } from "react";

import checkIcon from "../assets/check.svg";
import { FIELD_CLASS, PRIMARY_BUTTON_CLASS } from "../lib/form-classes";
import { fieldText } from "@/lib/form-field";
import { SuccessMessage } from "./SuccessMessage";

type AdvisorRole = "Potential Seller" | "Potential Buyer" | "Real Estate Agent";
type SubmissionStatus = "idle" | "sending" | "done" | "error";

const ADVISOR_ROLES: AdvisorRole[] = ["Potential Seller", "Potential Buyer", "Real Estate Agent"];
const MESSAGE_PLACEHOLDER = "Add a message (optional)";

const CHECKBOX_BOX_CLASS =
  "grid size-6 shrink-0 place-items-center rounded-control bg-surface group-hover:bg-divider group-focus-within:bg-surface";
const CHECKBOX_FOCUS_WRAP_CLASS =
  "inline-flex size-[1.875rem] shrink-0 items-center justify-center rounded-[0.4375rem] border border-transparent p-0.5 has-[:focus-visible]:border-beige-3";

// The design sets the message as one line only between bp1440 and bp1920.
function useSingleLineMessage(): boolean {
  const [singleLine, setSingleLine] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1440px) and (max-width: 1919px)");
    const update = (): void => setSingleLine(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return singleLine;
}

function RoleCheckbox({ checked, onChange, label }: {
  checked: boolean;
  onChange: () => void;
  label: string;
}): ReactNode {
  return (
    <label className="group flex cursor-pointer items-center gap-3 text-small leading-[1.4] text-ink">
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

/** The "contact the listing agent" lead form: who the visitor is, then how to reach them. */
export function AdvisorForm({ onClose }: { onClose: () => void }): ReactNode {
  const [roles, setRoles] = useState<AdvisorRole[]>([]);
  const [status, setStatus] = useState<SubmissionStatus>("idle");
  const [error, setError] = useState("");
  const singleLineMessage = useSingleLineMessage();

  function toggleRole(role: AdvisorRole): void {
    setRoles((current) => current.includes(role)
      ? current.filter((item) => item !== role)
      : [...current, role]);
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
      message: fieldText(data, "message"),
      extra: {
        lead_intent: "advisor-conversation",
        roles: roles.join(", "),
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
    return <SuccessMessage message="Thank you. An advisor will be in touch soon." onClose={onClose} />;
  }

  return (
    <form data-tr-lead-form className="flex w-full flex-col gap-6 bp1440:gap-8 bp1920:flex-1" onSubmit={(event) => void submit(event)}>
      <fieldset className="flex flex-col gap-3 bp1440:gap-6">
        <legend className="mb-3 text-base font-medium leading-[1.4] text-ink bp1440:mb-6 bp1440:text-[1.25rem]">Which best describes you?</legend>
        <div className="flex flex-col gap-2 bp390:flex-row bp390:flex-wrap bp390:gap-x-10 bp512:gap-x-25 lg:flex-nowrap lg:gap-x-8">
          {ADVISOR_ROLES.map((role) => (
            <RoleCheckbox
              key={role}
              label={role}
              checked={roles.includes(role)}
              onChange={() => toggleRole(role)}
            />
          ))}
        </div>
      </fieldset>
      <div className="flex flex-col gap-3 bp1440:gap-6">
        <h3 className="text-base font-medium leading-[1.4] text-ink bp1440:text-[1.25rem]">How can we reach you?</h3>
        <div className="flex flex-col gap-2 bp1440:gap-3">
          <label className="sr-only" htmlFor="advisor-name">Full Name</label>
          <input id="advisor-name" name="name" required autoComplete="name" placeholder="Full Name" className={FIELD_CLASS} />
          <label className="sr-only" htmlFor="advisor-email">Email</label>
          <input id="advisor-email" name="email" type="email" required autoComplete="email" placeholder="Email" className={FIELD_CLASS} />
          <label className="sr-only" htmlFor="advisor-phone">Phone number</label>
          <input id="advisor-phone" name="phone" type="tel" required autoComplete="tel" placeholder="Phone number" className={FIELD_CLASS} />
          <label className="sr-only" htmlFor="advisor-message">{MESSAGE_PLACEHOLDER}</label>
          {singleLineMessage ? (
            <input id="advisor-message" name="message" placeholder={MESSAGE_PLACEHOLDER} className={FIELD_CLASS} />
          ) : (
            <textarea
              id="advisor-message"
              name="message"
              placeholder={MESSAGE_PLACEHOLDER}
              className={`${FIELD_CLASS} h-22 bp425:h-33 resize-none py-3 lg:h-22 bp1920:h-36`}
            />
          )}
        </div>
      </div>
      <button type="submit" disabled={status === "sending"} className={`${PRIMARY_BUTTON_CLASS} bp1920:mt-auto`}>
        {status === "sending" ? "Sending…" : "Submit"}
      </button>
      {status === "error" ? <p role="alert" className="text-small text-ink">{error}</p> : null}
    </form>
  );
}
