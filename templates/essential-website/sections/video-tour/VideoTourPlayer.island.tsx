"use client";

// The video strip and its fullscreen player, on one mounted player per active row
// (./components/VideoStage.tsx): the strip previews the row muted for ten seconds while
// it is on screen, under its poster until the player reports playing; Play or a tab
// opens the same element fullscreen under its native or host controls, which only Exit
// and Escape close. Every source is driven through one bridge (./lib/provider.ts). The
// progress tabs are written per frame by style, never by state.

import type { IslandEditor, ItemBinding, SlotBindingMap } from "@homepages/concrete";
import { bindItems, useEditor } from "@homepages/concrete";
import { useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";

import type { RevealPhase } from "@/lib/reveal-phase";
import { VideoEmptyState } from "./components/VideoEmptyState";
import { VideoPreview } from "./components/VideoPreview";
import { VideoStage } from "./components/VideoStage";
import {
  clockHeld,
  clockPlaying,
  clockSeconds,
  clockSynced,
  type PlaybackClock,
  PREVIEW_MAX_SECONDS,
  previewHasEnded,
  previewProgress,
  STOPPED_CLOCK,
} from "./lib/preview-playback";
import { bridgeFor, linkProvider, type PlayerReport, watchPlayer } from "./lib/provider";
import type { VideoTour } from "./section";

export const editor = { live: true } satisfies IslandEditor;

type VideoTourBindings = SlotBindingMap<typeof VideoTour.schema>;
type VideoRow = ItemBinding<typeof VideoTour.schema.slots.videos>;

// A Tab within this long before focus left for a player's iframe means the visitor
// tabbed into the host's controls, and keeps focus there.
const TAB_INTO_IFRAME_MS = 500;

export default function VideoTourPlayer({ bindings }: { bindings: VideoTourBindings }): ReactNode {
  const rows = bindItems(bindings.videos);
  const reduceMotion = useReducedMotion() === true;
  const controller = useVideoTourController(rows, reduceMotion);

  if (!controller.activeRow || rows.length === 0) return <VideoEmptyState slot={bindings.videos} />;

  return (
    <div ref={controller.rootRef} className="relative w-full @container">
      <VideoPreview
        previewRow={controller.activeRow}
        previewIndex={controller.activeIndex}
        listBinding={bindings.videos}
        rows={rows}
        stage={
          <VideoStage
            row={controller.activeRow}
            expanded={controller.expanded}
            posterShown={!controller.previewPlaying || controller.previewEnded}
            stageRef={controller.stageRef}
            onExit={controller.exitPlayer}
          />
        }
        revealPhase={controller.revealPhase}
        reduceMotion={reduceMotion}
        onPlay={controller.openPlayer}
        onSelect={controller.openPlayer}
      />
    </div>
  );
}

function useVideoTourController(rows: readonly VideoRow[], reduceMotion: boolean) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [previewEnded, setPreviewEnded] = useState(false);
  const [revealPhase, setRevealPhase] = useState<RevealPhase>("shown");
  const { inCanvas, selection } = useEditor();
  // editor-reason: preview autoplay must not replace the row being edited.
  const editingSelectedVideo = inCanvas && selection?.kind === "slot" &&
    selection.slotId === "videos" && selection.itemIndex !== undefined &&
    selection.itemIndex >= 0 && selection.itemIndex < rows.length;

  const activeRow = rows[activeIndex] ?? rows[0];
  const provider = linkProvider(activeRow?.video.value);
  const hasRows = rows.length > 0;

  // Read by the player's reports and the visibility observer, so they see now, not the
  // render they were made in.
  const clockRef = useRef<PlaybackClock>(STOPPED_CLOCK);
  const progressRef = useRef(0);
  const visibleRef = useRef(false);
  const expandedRef = useRef(expanded);
  const previewEndedRef = useRef(false);
  const editingRef = useRef(editingSelectedVideo);
  const openedRef = useRef(false);
  const shownRef = useRef({ activeIndex, expanded });
  useEffect(() => {
    expandedRef.current = expanded;
    editingRef.current = editingSelectedVideo;
  });

  const bridge = () => bridgeFor(stageRef.current, provider);
  const writeProgress = (value: number): void => {
    progressRef.current = value;
    rootRef.current
      ?.querySelector<HTMLElement>(`[data-video-progress="${activeIndex}"]`)
      ?.style.setProperty("transform", `scaleX(${value})`);
  };

  // The preview plays only on screen, unended, and not under the editor's selection.
  const syncPreview = (): void => {
    if (expandedRef.current) return;
    if (visibleRef.current && !previewEndedRef.current && !editingRef.current) bridge()?.play();
    else bridge()?.pause();
  };

  const endPreview = (): void => {
    if (previewEndedRef.current || editingRef.current) return;
    previewEndedRef.current = true;
    setPreviewEnded(true);
    writeProgress(1);
    bridge()?.pause();
  };

  const restartPreview = (): void => {
    previewEndedRef.current = false;
    setPreviewEnded(false);
    setPreviewPlaying(false);
    clockRef.current = STOPPED_CLOCK;
    writeProgress(0);
    bridge()?.rewind();
  };

  // Read rather than closed over, so the long-lived listeners below never go stale.
  const latest = { syncPreview, endPreview, restartPreview, bridge };
  const latestRef = useRef(latest);
  useEffect(() => {
    latestRef.current = latest;
  });

  useEffect(() => {
    if (selection?.kind !== "slot" || selection.slotId !== "videos") return;
    if (selection.itemIndex === undefined || !rows[selection.itemIndex]) return;
    setActiveIndex(selection.itemIndex);
    setExpanded(false);
  }, [selection, rows.length]);

  // Each newly active row replays the copy's reveal.
  useLayoutEffect(() => {
    if (reduceMotion) {
      setRevealPhase("shown");
      return undefined;
    }

    setRevealPhase("hidden");
    const frame = window.requestAnimationFrame(() => setRevealPhase("shown"));
    return () => window.cancelAnimationFrame(frame);
  }, [activeIndex, reduceMotion]);

  // The active row's player, for as long as it is this row in this mode. A mode change
  // rewrites a link's `src`, so its outgoing document is ignored until the new one loads.
  useEffect(() => {
    if (!hasRows) return undefined;
    const reloaded = provider !== "other" && shownRef.current.activeIndex === activeIndex && shownRef.current.expanded !== expanded;
    shownRef.current = { activeIndex, expanded };
    clockRef.current = STOPPED_CLOCK;
    setPreviewPlaying(false);
    if (!expanded) {
      previewEndedRef.current = false;
      setPreviewEnded(false);
      writeProgress(0);
    }

    const onReport = (report: PlayerReport): void => {
      const now = performance.now();
      const current = latestRef.current;
      switch (report.kind) {
        case "ready":
          // The player starts muted; opened, it plays with sound from here.
          if (expanded) {
            current.bridge()?.setMuted(false);
            current.bridge()?.play();
          }
          else current.syncPreview();
          return;
        case "playing":
          clockRef.current = clockPlaying(clockRef.current, now);
          if (!expanded) setPreviewPlaying(true);
          return;
        case "paused":
          clockRef.current = clockHeld(clockRef.current, now);
          return;
        case "time":
          clockRef.current = clockSynced(clockRef.current, report.seconds, report.duration, now);
          return;
        case "ended":
          clockRef.current = clockHeld(clockRef.current, now);
          if (!expanded) current.endPreview();
          return;
      }
    };
    return watchPlayer(stageRef.current, provider, reloaded, onReport);
  }, [activeIndex, expanded, hasRows, provider]);

  // The active tab fills with the preview's capped progress, never backward.
  useEffect(() => {
    if (expanded || !hasRows) return undefined;
    let frame = 0;
    const tick = (): void => {
      if (!previewEndedRef.current) {
        const seconds = clockSeconds(clockRef.current, performance.now());
        const { duration } = clockRef.current;
        if (previewHasEnded(seconds, duration, PREVIEW_MAX_SECONDS)) latestRef.current.endPreview();
        else {
          const progress = previewProgress(seconds, duration, PREVIEW_MAX_SECONDS);
          if (progress > progressRef.current) writeProgress(progress);
        }
      }
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [activeIndex, expanded, hasRows]);

  // The preview plays only while a fifth of the strip is on screen; an ended preview
  // restarts when the visitor scrolls back to it.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.2);
      const entering = visible && !visibleRef.current;
      visibleRef.current = visible;
      if (expandedRef.current) return;
      if (entering && previewEndedRef.current && !editingRef.current) latestRef.current.restartPreview();
      latestRef.current.syncPreview();
    }, { threshold: 0.2 });
    observer.observe(root);
    return () => observer.disconnect();
  }, [hasRows]);

  useEffect(() => {
    latestRef.current.syncPreview();
  }, [editingSelectedVideo]);

  // Opened: the page holds still and focus moves into the player; closed, it returns to
  // the strip's play button.
  useEffect(() => {
    if (expanded) {
      openedRef.current = true;
      stageRef.current?.focus({ preventScroll: true });
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = previousOverflow;
      };
    }
    if (!openedRef.current) return undefined;
    openedRef.current = false;
    rootRef.current?.querySelector<HTMLButtonElement>('button[aria-label="Play video tour"]')?.focus({ preventScroll: true });
    return undefined;
  }, [expanded]);

  // Escape is a document listener, so it works wherever a click left focus. A click into
  // a link's iframe hands the iframe the keyboard, so focus is taken back to the player
  // after it (the click itself still reaches the host's controls); a Tab into the iframe
  // keeps it there, for the host's keyboard controls.
  useEffect(() => {
    if (!expanded) return undefined;
    let tabbedAt = Number.NEGATIVE_INFINITY;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Tab") tabbedAt = performance.now();
      if (event.key !== "Escape") return;
      // The player is modal: Escape is its alone, and must not reach a `window` listener
      // behind it (the neighborhood map's refocuses its own button, scrolling the page).
      event.stopPropagation();
      exitPlayerRef.current();
    };
    let refocus = 0;
    const onBlur = (): void => {
      const stage = stageRef.current;
      const focused = document.activeElement;
      if (!stage || !(focused instanceof HTMLIFrameElement) || !stage.contains(focused)) return;
      if (performance.now() - tabbedAt < TAB_INTO_IFRAME_MS) return;
      refocus = window.setTimeout(() => stage.focus({ preventScroll: true }), 0);
    };
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("blur", onBlur);
    return () => {
      window.clearTimeout(refocus);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("blur", onBlur);
    };
  }, [expanded]);

  // The active row restarts with sound inside the visitor's gesture; another row mounts
  // straight into the player, and its first report unmutes it.
  function openPlayer(index = activeIndex): void {
    if (rows.length === 0) return;
    const nextIndex = (index + rows.length) % rows.length;
    // editor-reason: the fullscreen player is a takeover that would cover the page being edited.
    if (inCanvas) {
      setActiveIndex(nextIndex);
      return;
    }
    if (nextIndex === activeIndex) {
      const player = bridge();
      player?.rewind();
      player?.setMuted(false);
      player?.play();
    }
    else setActiveIndex(nextIndex);
    setExpanded(true);
  }

  // Back to the muted preview from the top; the stage's report plays it if on screen.
  function exitPlayer(): void {
    const player = bridge();
    player?.setMuted(true);
    player?.rewind();
    setExpanded(false);
  }
  const exitPlayerRef = useRef(exitPlayer);
  useEffect(() => {
    exitPlayerRef.current = exitPlayer;
  });

  return {
    rootRef,
    stageRef,
    activeRow,
    activeIndex,
    expanded,
    previewPlaying,
    previewEnded,
    revealPhase,
    openPlayer,
    exitPlayer,
  };
}
