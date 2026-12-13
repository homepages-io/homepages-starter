"use client";

import { type ItemBinding, slotAddress, Video } from "@homepages/concrete";
import type { ReactNode, Ref } from "react";

import closeFullscreenIcon from "../assets/close-fullscreen.svg";
import { playableValue } from "../lib/provider";
import type { VideoTour } from "../section";

type VideoRow = ItemBinding<typeof VideoTour.schema.slots.videos>;

type VideoStageProps = {
  row: VideoRow;
  expanded: boolean;
  /** The poster covers the preview until the player reports playing, and once it ends. */
  posterShown: boolean;
  stageRef: Ref<HTMLDivElement>;
  onExit: () => void;
};

/**
 * The active row's one player, in the strip and in the fullscreen takeover alike: the
 * stage's box changes, the `<Video>` element stays. `controls` IS the mode, so a link's
 * iframe reloads with its host's controls on (the kit writes playback onto the
 * provider's URL) and the island re-greets it (`../lib/provider.ts`). Geometry and fit
 * are styles.css's, for an iframe and a `<video>` alike.
 */
export function VideoStage({ row, expanded, posterShown, stageRef, onExit }: VideoStageProps): ReactNode {
  const poster = slotAddress(row.video);

  return (
    <div
      ref={stageRef}
      data-video-mode={expanded ? "player" : "preview"}
      role={expanded ? "dialog" : undefined}
      aria-modal={expanded || undefined}
      aria-label={expanded ? "Video tour player" : undefined}
      tabIndex={expanded ? -1 : undefined}
      className={expanded
        ? "fixed inset-0 z-50 flex h-[100dvh] w-[100dvw] flex-col overflow-hidden bg-ink outline-none"
        : "pointer-events-none absolute inset-0 overflow-hidden"}
    >
      {/* Exit sits in its own bar, above the media, so no host's controls or iframe cover it. */}
      {expanded ? (
        <div className="flex shrink-0 justify-end px-4 py-4 max-lg:md:px-5 bp1440:px-5 bp1920:px-10">
          <button
            type="button"
            aria-label="Exit video player"
            onClick={onExit}
            className="size-6 rounded-control text-background transition-colors hover:bg-background/10 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-background"
          >
            <img src={closeFullscreenIcon} alt="" aria-hidden="true" className="size-full" />
          </button>
        </div>
      ) : null}
      <div className="video-tour-media">
        <Video
          key={row.index}
          value={playableValue(row.video.value)}
          alt={row.headline.value}
          frame={false}
          // Muted autoplay at mount, so no browser refuses the first frame; the island
          // unmutes the player. It loops, as the template's own player did.
          playback={{ autoplay: true, muted: true, loop: expanded, controls: expanded, preload: "metadata", playsinline: true }}
        />
        {!expanded && poster ? (
          <img
            src={poster}
            alt=""
            aria-hidden="true"
            decoding="async"
            className={`video-tour-poster transition-opacity duration-700 ease-in-out motion-reduce:duration-0 ${posterShown ? "opacity-100" : "opacity-0"}`}
          />
        ) : null}
      </div>
    </div>
  );
}
