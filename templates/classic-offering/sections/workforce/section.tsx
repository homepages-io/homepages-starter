import { compute, facts, number, Section, section, select, Slot } from "@homepages/concrete";

import { PageFrame } from "../../components/PageFrame";
import { frameSlots } from "../../lib/frame-slots";
import { PAGE } from "../../lib/page";
import WorkforcePanel from "./WorkforcePanel.island";

// Workforce: an ink panel with the jobs headline and four
// figures, and bars for jobs by ZIP code, schooling and commutes. Every figure is the U.S.
// Census Bureau's, read live while the memorandum is captured (./lib/workforce.ts).
//
// The body is 960 x 684.

// The property's point: two number slots, since a {lat,lng} object maps to no slot type.
// Hidden, and hidden: the user moves the property by its address.
const lat = number({ decimals: true, source: facts.address.latitude, hidden: true, required: true, label: "Map center latitude" });
const lng = number({ decimals: true, source: facts.address.longitude, hidden: true, required: true, label: "Map center longitude" });

export const Workforce = section(
  {
    key: "workforce",
    label: "Workforce",
    display: {
      // A property with no point has no ZIP codes to count: the page drops out. `visible`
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
          page="workforce"
          name="Workforce"
          property={<Slot.Text slot={slot.bar_property} as="span" selectable={false} />}
          brokerage={<Slot.Text slot={slot.brokerage} as="span" selectable={false} />}
        >
          <div className="absolute top-0 left-0 h-684 w-960">
            <WorkforcePanel center={center} />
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
