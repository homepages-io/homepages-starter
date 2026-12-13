import { Slot, type SlotBindingMap } from "@homepages/concrete";
import type { ReactNode } from "react";

import type { Header } from "../section";

type ListingAgent = SlotBindingMap<typeof Header.schema>["listing_agent"];

/** The listing agent above each contact form: headshot, then the name, the title beneath it and the email. Hidden with no agent field present. */
export function AgentCard({ agent }: { agent: ListingAgent }): ReactNode {
  const hasAgent = agent.agent_headshot.present
    || agent.agent_name.present
    || agent.agent_title.present
    || agent.agent_email.present;

  return (
    <Slot.Object slot={agent} as="div" hidden={!hasAgent} className="flex w-full items-center gap-3">
      <div className={agent.agent_headshot.present ? "size-12.5 shrink-0 overflow-hidden lg:size-15" : "hidden"}>
        <Slot.Image
          slot={agent.agent_headshot}
          fit="cover"
          sizes="(min-width: 64rem) 3.75rem, 3.125rem"
          className="h-full w-full object-cover"
        />
      </div>
      <div className="min-w-0 flex-1 text-small leading-[1.4]">
        <Slot.Text slot={agent.agent_name} as="p" className="truncate text-ink" />
        <Slot.Text slot={agent.agent_title} as="p" className="line-clamp-2 text-ink/40" />
        <Slot.Email
          slot={agent.agent_email}
          className="block truncate text-ink/20 underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-muted"
        />
      </div>
    </Slot.Object>
  );
}
