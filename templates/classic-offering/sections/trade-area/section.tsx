import { compute, facts, number, Section, section, select, Slot } from "@homepages/concrete";

import { PageFrame } from "../../components/PageFrame";
import { frameSlots } from "../../lib/frame-slots";
import { PAGE } from "../../lib/page";
import TradeColumn from "./TradeColumn.island";
import TradeMap from "./TradeMap.island";

// Trade area: a map of the 1, 3 and 5-mile rings
// around the property with the block groups shaded by how densely people live, and beside
// it the title, a line on the people within a mile, the seven Census figures for each
// ring, and the source line. Every figure is the U.S. Census Bureau's, read live while the
// memorandum is captured (./lib/census.ts); none is stored in the content.
//
// The body is 960 x 684: the map x 0..480, the column x 518..960 (442 wide).

// The property's point: two number slots, since a {lat,lng} object maps to no slot type.
// Hidden, and hidden: the user moves the property by its address.
const lat = number({ decimals: true, source: facts.address.latitude, hidden: true, required: true, label: "Map center latitude" });
const lng = number({ decimals: true, source: facts.address.longitude, hidden: true, required: true, label: "Map center longitude" });

export const TradeArea = section(
  {
    key: "trade-area",
    label: "Trade area",
    display: {
      // A property with no point has no rings to count: the page drops out. `visible`
      // leads, so a failed compute leaves it shown.
      visibility: select({
        values: ["visible", "hidden"],
        source: compute({ reads: [lat, lng] }, (la, ln) => (typeof la === "number" && typeof ln === "number" ? "visible" : "hidden")),
      }),
    },
    slots: {
      ...frameSlots(),
      lat,
      lng,
    },
  },
  ({ slot, nav }) => {
    const center = slot.lat.value !== null && slot.lng.value !== null ? { lat: slot.lat.value, lng: slot.lng.value } : null;
    return (
      <Section id={nav.selfAnchor} className={PAGE}>
        <PageFrame
          page="trade-area"
          name="Trade area"
          property={<Slot.Text slot={slot.bar_property} as="span" selectable={false} />}
          brokerage={<Slot.Text slot={slot.brokerage} as="span" selectable={false} />}
        >
          <div className="absolute top-0 left-0 h-684 w-480 overflow-hidden bg-stone">
            <TradeMap center={center} />
          </div>

          <div className="absolute top-0 left-518 flex h-684 w-442 flex-col">
            <div className="relative min-h-0 flex-1">
              <TradeColumn center={center} />
            </div>
          </div>

          <div className="hidden">
            <Slot.Number slot={slot.lat} as="span" />
            <Slot.Number slot={slot.lng} as="span" />
          </div>
        </PageFrame>
      </Section>
    );
  },
);
