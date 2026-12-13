"use client";

import { Slot } from "@homepages/concrete";
import type { ReactNode } from "react";

import { ArrowLoop } from "@/components/ArrowLoop";
import { footerSectionIdFromHref, UNIT_INTEREST_DATASET_KEY, UNIT_INTEREST_EVENT } from "@/lib/unit-interest";
import contactArrowIcon from "../assets/contact-arrow.svg";
import type { AvailableUnitsBindings } from "../UnitBrowser.island";

// The listing agent's card under the open unit. With a footer on the page it links there
// and tells the footer which unit the visitor asked about (the footer's unit-interest
// contract, @/lib/unit-interest), so its form preselects that unit.

export function AgentContact({
  agent,
  unitLabel,
  footerHref,
}: {
  agent: AvailableUnitsBindings["listing_agent"];
  unitLabel: string;
  footerHref?: string;
}): ReactNode {
  const hasAgent = agent.agent_headshot.present || agent.agent_name.present || agent.agent_title.present || agent.agent_email.present;
  if (!hasAgent) return null;

  return (
    <Slot.Object
      slot={agent}
      as="div"
      className="rounded-control bg-surface lg:w-fit bp1440:mt-auto"
    >
      {footerHref ? (
        <a
          href={footerHref}
          aria-label={`Contact ${agent.agent_name.value || "the listing agent"} about this unit`}
          onClick={() => rememberUnitInterest(footerHref, unitLabel)}
          className="group flex w-full items-center justify-between gap-3 p-2 text-inherit no-underline lg:justify-start lg:gap-6 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <AgentCardBody agent={agent} />
          <span className="grid size-11 shrink-0 place-items-center rounded-control bg-ink transition-colors group-hover:bg-ink/80">
            <ArrowLoop src={contactArrowIcon} />
          </span>
        </a>
      ) : (
        <div className="flex w-full items-center justify-between gap-3 p-2 lg:justify-start lg:gap-6">
          <AgentCardBody agent={agent} />
        </div>
      )}
    </Slot.Object>
  );
}

function rememberUnitInterest(footerHref: string, unitLabel: string): void {
  const trimmed = unitLabel.trim();
  if (!trimmed) return;
  const footerId = footerSectionIdFromHref(footerHref);
  if (footerId) {
    const footer = document.getElementById(footerId);
    if (footer) footer.dataset[UNIT_INTEREST_DATASET_KEY] = trimmed;
  }
  window.dispatchEvent(
    new CustomEvent(UNIT_INTEREST_EVENT, { detail: { unitLabel: trimmed } }),
  );
}

function AgentCardBody({ agent }: { agent: AvailableUnitsBindings["listing_agent"] }): ReactNode {
  return (
    <div className="flex min-w-0 items-center gap-3">
      {agent.agent_headshot.present ? (
        <div className="size-11 shrink-0 overflow-hidden rounded-[0.1875rem]">
          <Slot.Image
            slot={agent.agent_headshot}
            fit="cover"
            sizes="2.75rem"
            className="size-full object-cover"
          />
        </div>
      ) : null}
      <div className="min-w-0 text-small leading-[1.4]">
        <FittingLine className="font-medium text-ink">
          <span className="min-w-0 truncate">Contact</span>
          <span className="whitespace-nowrap">{" "}to learn more</span>
        </FittingLine>
        {agent.agent_name.present || agent.agent_title.present ? (
          <FittingLine className="text-ink/40">
            {agent.agent_name.present ? (
              <Slot.Text slot={agent.agent_name} as="span" className="min-w-0 truncate" />
            ) : null}
            {agent.agent_title.present ? (
              agent.agent_name.present ? (
                <span className="whitespace-nowrap">
                  ,{" "}
                  <Slot.Text slot={agent.agent_title} as="span" />
                </span>
              ) : (
                <Slot.Text slot={agent.agent_title} as="span" className="min-w-0 truncate" />
              )
            ) : null}
          </FittingLine>
        ) : null}
      </div>
    </div>
  );
}

// One line that drops its tail rather than wrap: the lead ("Contact", the agent's name)
// always shows, and the tail (" to learn more", ", Listing Agent") joins it only while
// both fit at the width the card has. A tail that doesn't fit wraps to a second row the
// one-line height clips, so each line shortens on its own words, at no fixed breakpoint;
// a lead longer than the line truncates.
function FittingLine({ className, children }: { className: string; children: ReactNode }): ReactNode {
  return <p className={`flex h-[1lh] min-w-0 flex-wrap overflow-hidden ${className}`}>{children}</p>;
}
