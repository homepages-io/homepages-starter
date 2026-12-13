import { Slot, type SlotBinding } from "@homepages/concrete";
import type { ReactNode } from "react";

import { MediaPlaceholder, VideoGlyph } from "@/components/MediaPlaceholder";
import type { VideoTour } from "../section";
import { PREVIEW_HEIGHT_CLASS } from "./VideoPreview";

// The strip with no video, from a fill that found none or a live edit that removed the
// last row: the strip's own dark box, rooted at the videos list's marked container so
// a click selects the list.
export function VideoEmptyState({ slot }: { slot: SlotBinding<typeof VideoTour.schema.slots.videos> }): ReactNode {
  return (
    <div className="relative w-full @container">
      <Slot.List slot={slot} as="div" className={`flex w-full bg-ink ${PREVIEW_HEIGHT_CLASS}`}>
        <MediaPlaceholder icon={<VideoGlyph />} label="Video coming soon" className="w-full text-background/60" />
      </Slot.List>
    </div>
  );
}
