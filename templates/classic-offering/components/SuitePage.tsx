import { Section, type SectionRenderBindings, Slot } from "@homepages/concrete";
import type { ReactNode } from "react";

import { PAGE, type PageId } from "../lib/page";
import type { suiteDisplay, suiteSlots } from "../lib/suites";
import { Icon } from "./Icon";
import { PageFrame } from "./PageFrame";
import PlanPins from "./PlanPins.island";

// A suite's page: the floor plan with a numbered
// pin where each photo was taken, the size and terms, a sentence, the tour button (or "Tours
// by appointment"), and the photos with matching numbers. A wide plan takes the full width and
// shows two photos. With no plan the photos take its place.
//
// The body is 960 x 684. Standard: plan 608 x 475, side 317, three photos 196 x 188.
// Wide: plan 960 x 288; under it the side 296 and two photos 309 x 375.

export type SuiteBindings = SectionRenderBindings<ReturnType<typeof suiteSlots>, ReturnType<typeof suiteDisplay>>;

const BADGE = "absolute flex items-center justify-center rounded-full type-small";

export function SuitePage({ slot, nav, variant, page }: SuiteBindings & { page: PageId }): ReactNode {
  const wide = variant === "wide" && slot.plan.present;
  const all = [
    { n: 1, photo: slot.photo_1, caption: slot.caption_1, x: slot.pin_1_x, y: slot.pin_1_y },
    { n: 2, photo: slot.photo_2, caption: slot.caption_2, x: slot.pin_2_x, y: slot.pin_2_y },
    { n: 3, photo: slot.photo_3, caption: slot.caption_3, x: slot.pin_3_x, y: slot.pin_3_y },
  ];
  const visible = all.filter((p) => p.photo.present);
  const shown = wide ? visible.slice(0, 2) : visible;
  const hasPlan = slot.plan.present;
  const pinned = (p: (typeof all)[number]) => slot.plan.present && p.x.value !== null && p.y.value !== null;

  const terms = [
    [<Slot.Text key="rate" slot={slot.rate_label} as="span" selectable={false} />, slot.rate],
    ["Available", slot.available],
    ["Lease term", slot.term],
    ["Use", slot.use],
  ] as const;

  const picture = (p: (typeof all)[number]) => (
    <div key={p.n} className={shown.includes(p) ? "relative min-h-0 overflow-hidden bg-tint" : "hidden"}>
      <Slot.Image slot={p.photo} frame={false} fit="cover" className="concrete-image-frame h-full w-full max-w-none" />
      {pinned(p) ? <span className={`${BADGE} top-8 left-8 size-24 bg-white text-ink`}>{p.n}</span> : null}
      <Slot.Text slot={p.caption} as="p" className={p.caption.present ? "type-small absolute bottom-8 left-8 bg-ink px-6 py-2 text-white" : "hidden"} />
      <span className="hidden">
        <Slot.Number slot={p.x} as="span" />
        <Slot.Number slot={p.y} as="span" />
      </span>
    </div>
  );

  return (
    <Section id={nav.selfAnchor} className={PAGE}>
      <PageFrame
        page={page}
        name={<Slot.Text slot={slot.name} as="span" />}
        property={<Slot.Text slot={slot.meta} as="span" selectable={false} />}
        brokerage={<Slot.Text slot={slot.brokerage} as="span" selectable={false} />}
      >
        <div className={`absolute top-0 left-0 grid h-684 w-960 gap-y-21 ${wide ? "grid-cols-[296px_629px] grid-rows-[288px_375px] gap-x-35" : "grid-cols-[608px_317px] grid-rows-[475px_188px] gap-x-35"}`}>
          <div data-plan-frame className={!hasPlan ? "hidden" : `relative border border-line bg-white ${wide ? "col-span-2" : shown.length === 0 ? "row-span-2" : ""}`}>
            <div className="absolute inset-16">
              <Slot.Image slot={slot.plan} frame={false} fit="contain" className="h-full w-full max-w-none" />
            </div>
            {shown.some(pinned) ? <PlanPins pins={shown.filter(pinned).map((p) => ({ n: p.n, x: p.x.value ?? 0, y: p.y.value ?? 0 }))} /> : null}
          </div>

          <div className={`flex min-h-0 flex-col ${wide ? "row-start-2 gap-12" : "col-start-2 row-span-2 row-start-1 gap-14"}`}>
            <div className="flex flex-col gap-6">
              <Slot.Text slot={slot.floor} as="p" className="type-eyebrow" />
              <p className={slot.size.present ? "flex items-baseline gap-6" : "hidden"}>
                <Slot.Text slot={slot.size} as="span" className="type-big" />
                <span className="type-head">SF</span>
              </p>
            </div>
            <dl className="flex flex-col border-t border-line">
              {terms.map(([label, value], i) => (
                <div key={i} className={value.present ? `flex items-baseline justify-between gap-16 border-b border-line ${wide ? "py-4" : "py-5"}` : "hidden"}>
                  <dt className="type-body text-mute">{label}</dt>
                  <Slot.Text slot={value} as="dd" className="type-body text-right" />
                </div>
              ))}
            </dl>
            <Slot.Text slot={slot.about} as="p" className="type-body" />
            <Slot.Url
              slot={slot.tour}
              as="a"
              className={slot.tour.present ? `type-eyebrow flex h-32 w-fit shrink-0 items-center gap-8 rounded-xs bg-ink px-14 text-white! ${wide ? "" : "mt-auto"}` : "hidden"}
            >
              <Icon name="play" className="size-14" />
              Virtual tour
            </Slot.Url>
            {slot.tour.present ? null : <p className={`type-small text-mute ${wide ? "" : "mt-auto"}`}>Tours by appointment</p>}
          </div>

          <div
            className={
              wide
                ? "col-start-2 row-start-2 grid min-h-0 grid-cols-2 gap-10"
                : hasPlan
                  ? shown.length === 0
                    ? "hidden"
                    : "col-start-1 row-start-2 grid min-h-0 grid-cols-3 gap-10"
                  : "col-start-1 row-span-2 row-start-1 grid min-h-0 gap-10"
            }
          >
            {all.map(picture)}
          </div>
        </div>
        <div className="hidden">
          <Slot.Text slot={slot.short} as="span" />
        </div>
      </PageFrame>
    </Section>
  );
}
