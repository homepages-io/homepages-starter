import "./styles.css";

import { compute, facts, fill, list, object, Section, section, select, text, video } from "@homepages/concrete";
import { PROPERTY } from "@/fill-reads";

import VideoTourPlayer from "./VideoTourPlayer.island";

// The strip's previews play muted; the fullscreen player turns the controls on.
const videoField = video({
  label: "Video",
  playback: {
    controls: false,
    muted: true,
    playsinline: true,
    preload: "metadata",
  },
  from: facts.property_media,
});
// The headline and description are set over the video, and their caps are the most the
// copy holds before the headline runs into the Play button (at 1024, past 1.75 times the
// 60 and 180 they were drawn for). Their briefs name the length they were drawn for.
const headline = text.medium({
  label: "Video headline",
  cap: 105,
  source: fill.write({
    reads: [...PROPERTY, videoField],
    brief: "The headline over this video, read by a visitor deciding whether to watch it: a line of about eight words on what the video shows of the property.",
  }),
});

const videos = list({
  label: "Videos",
  min: 1,
  max: 8,
  source: fill.pick({
    reads: PROPERTY,
    brief: "The strongest short property-tour clips, one per row, favoring well-lit interiors that give a clear sense of the home.",
  }),
  item: object({
    label: headline,
    fields: {
      video: videoField,
      headline,
      description: text.medium({
        label: "Video description",
        cap: 315,
        source: fill.write({
          reads: [...PROPERTY, videoField],
          brief: "The short description under this video's headline, read by a visitor deciding whether to watch it, in about twenty-five words: what they will see of the property in it, adding to what the headline says.",
        }),
      }),
    },
  }),
});

// The video strip and its fullscreen player. The list is the section's one slot, so each
// video row is the list's object and no editor card is declared. Off while the list is
// empty; switched back on, the strip draws its null state.
export const VideoTour = section(
  {
    key: "video-tour",
    label: "Video Tour",
    display: {
      visibility: select({
        values: ["visible", "hidden"],
        source: compute({ reads: [videos] }, (rows) => ((rows ?? []).length > 0 ? "visible" : "hidden")),
      }),
    },
    slots: {
      videos,
    },
  },
  ({ slot, nav }) => (
    <Section id={nav.selfAnchor} className="bg-background text-ink">
      <div className="flex w-full items-center bg-background px-3 pb-12 bp390:px-4 max-lg:md:px-5 lg:flex-col lg:items-start lg:gap-12 lg:pb-20 bp1440:pb-[6.25rem] bp1920:pb-[9.375rem]">
        <VideoTourPlayer bindings={slot} />
      </div>
    </Section>
  ),
);
