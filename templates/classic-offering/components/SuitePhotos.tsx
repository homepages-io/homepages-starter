import { Section, type SectionRenderBindings, Slot } from "@homepages/concrete";
import type { ReactNode } from "react";

import { PAGE, type PageId } from "../lib/page";
import type { suitePhotoDisplay, suitePhotoSlots } from "../lib/suites";
import { PageFrame } from "./PageFrame";

// A suite's existing-conditions page: six photos of one suite, three across, captioned
// only where someone wrote a caption. The body is 960 x 684: each photo 312 x 336, 12 apart.

export type SuitePhotoBindings = SectionRenderBindings<ReturnType<typeof suitePhotoSlots>, ReturnType<typeof suitePhotoDisplay>>;

export function SuitePhotos({ slot, nav, page }: SuitePhotoBindings & { page: PageId }): ReactNode {
  const photos = [
    [slot.photo_1, slot.caption_1],
    [slot.photo_2, slot.caption_2],
    [slot.photo_3, slot.caption_3],
    [slot.photo_4, slot.caption_4],
    [slot.photo_5, slot.caption_5],
    [slot.photo_6, slot.caption_6],
  ] as const;
  return (
    <Section id={nav.selfAnchor} className={PAGE}>
      <PageFrame
        page={page}
        name={<Slot.Text slot={slot.name} as="span" selectable={false} />}
        property="Existing conditions"
        brokerage={<Slot.Text slot={slot.brokerage} as="span" selectable={false} />}
      >
        <div className="grid h-684 w-960 grid-cols-3 grid-rows-2 gap-12">
          {photos.map(([photo, caption], i) => (
            <div key={i} className={photo.present ? "relative overflow-hidden bg-tint" : "relative overflow-hidden"}>
              <Slot.Image slot={photo} frame={false} fit="cover" className="concrete-image-frame h-full w-full max-w-none" />
              <Slot.Text slot={caption} as="p" className={caption.present ? "type-small absolute bottom-8 left-8 bg-ink px-6 py-2 text-white" : "hidden"} />
            </div>
          ))}
        </div>
      </PageFrame>
    </Section>
  );
}
