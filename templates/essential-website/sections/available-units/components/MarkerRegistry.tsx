import { Slot } from "@homepages/concrete";
import type { ReactNode } from "react";

import type { AvailableUnitsBindings, UnitRow } from "../UnitBrowser.island";

/**
 * Every slot's marker once, hidden: the visible markup drops a filtered-out unit and
 * draws the agent only inside the open card, so this keeps each slot findable by the editor.
 */
export function MarkerRegistry({ bindings, rows }: { bindings: AvailableUnitsBindings; rows: UnitRow[] }): ReactNode {
  return (
    <div className="hidden" aria-hidden="true">
      <Slot.Object slot={bindings.listing_agent} as="div">
        <Slot.Image slot={bindings.listing_agent.agent_headshot} />
        <Slot.Text slot={bindings.listing_agent.agent_name} as="span" />
        <Slot.Text slot={bindings.listing_agent.agent_title} as="span" />
        <Slot.Email slot={bindings.listing_agent.agent_email} />
      </Slot.Object>
      <Slot.List slot={bindings.units} as="div">
        {rows.map((row) => (
          <Slot.Object key={row.index} slot={row} as="div">
            <Slot.Text slot={row.unit_label} as="span" />
            <Slot.Number slot={row.beds} as="span" />
            <Slot.Number slot={row.baths} as="span" />
            <Slot.Number slot={row.sqft} as="span" />
            <Slot.Text slot={row.price} as="span" />
            <Slot.List slot={row.floor_plans} as="span" />
            <Slot.Text slot={row.description} as="span" />
            <Slot.List slot={row.features} as="span" />
          </Slot.Object>
        ))}
      </Slot.List>
    </div>
  );
}
