"use client";

// A row's player, whoever hosts it: the four things the island tells it (rewind, play,
// pause, mute) and the four things it reports back (ready, playing, paused, the time),
// in the `<video>` element's events or the provider iframe's own postMessage dialect.
// The strip pauses a preview at its cap and while it is off screen.

import type { VideoValue } from "@homepages/concrete";

export type Provider = "youtube" | "vimeo" | "other";

/** The four things the island ever tells a player, whoever hosts it. */
export type PlayerBridge = {
  rewind: () => void;
  play: () => void;
  pause: () => void;
  setMuted: (muted: boolean) => void;
};

/** What a player says back. `ready` means it can now take the bridge's commands. */
export type PlayerReport =
  | { kind: "ready" }
  | { kind: "playing" }
  | { kind: "paused" }
  | { kind: "ended" }
  | { kind: "time"; seconds: number; duration: number };

export const VIMEO_ORIGIN = "https://player.vimeo.com";

// YouTube's player states, per the IFrame Player API.
const YT_ENDED = 0;
const YT_PLAYING = 1;
const YT_PAUSED = 2;
const YT_BUFFERING = 3;
// The Vimeo events the island subscribes to once its player is ready.
const VIMEO_EVENTS = ["play", "pause", "ended", "timeupdate"] as const;

/** A linked video's provider: the resolver's declared id first, else the host. */
export function linkProvider(value: VideoValue | null | undefined): Provider {
  if (!value || value.provider === null || !value.url) return "other";
  const hint = (value.provider || (URL.canParse(value.url) ? new URL(value.url).hostname : "")).toLowerCase();
  if (hint.includes("youtube") || hint.includes("youtu.be")) return "youtube";
  if (hint.includes("vimeo")) return "vimeo";
  return "other";
}

/** The value `<Video>` gets: the kit maps playback onto the provider's params; this
 *  adds only `enablejsapi=1` on a YouTube link, which turns on its state reports. */
export function playableValue(value: VideoValue | null | undefined): VideoValue | null {
  if (!value) return null;
  if (linkProvider(value) !== "youtube" || !value.url || !URL.canParse(value.url)) return value;
  const url = new URL(value.url);
  url.searchParams.set("enablejsapi", "1");
  return { ...value, url: url.toString() };
}

/** A provider's message, whichever dialect: the string-or-object payload parsed once. */
export function providerMessage(data: unknown): Record<string, unknown> | null {
  if (typeof data === "string") {
    try { data = JSON.parse(data); }
    catch { return null; }
  }
  return typeof data === "object" && data !== null ? (data as Record<string, unknown>) : null;
}

/** A provider message as reports, in the order the island should apply them. */
export function providerReports(provider: Provider, message: Record<string, unknown>): PlayerReport[] {
  const reports: PlayerReport[] = [];
  if (provider === "youtube") {
    if (message.event === "onReady" || message.event === "initialDelivery") reports.push({ kind: "ready" });
    // `onStateChange` carries the bare state; `infoDelivery` an object of whatever changed.
    const info = message.info;
    const state = typeof info === "number" ? info : (info as { playerState?: unknown } | null | undefined)?.playerState;
    if (typeof info === "object" && info !== null) {
      const { currentTime, duration } = info as { currentTime?: unknown; duration?: unknown };
      if (typeof currentTime === "number") reports.push({ kind: "time", seconds: currentTime, duration: typeof duration === "number" ? duration : Number.NaN });
    }
    if (state === YT_PLAYING) reports.push({ kind: "playing" });
    if (state === YT_PAUSED || state === YT_BUFFERING) reports.push({ kind: "paused" });
    if (state === YT_ENDED) reports.push({ kind: "ended" });
    return reports;
  }
  if (provider === "vimeo") {
    if (message.event === "ready") reports.push({ kind: "ready" });
    const data = message.data as { seconds?: unknown; duration?: unknown } | undefined;
    if ((message.event === "timeupdate" || message.event === "playProgress") && typeof data?.seconds === "number") {
      reports.push({ kind: "time", seconds: data.seconds, duration: typeof data.duration === "number" ? data.duration : Number.NaN });
    }
    if (message.event === "play" || message.event === "playing") reports.push({ kind: "playing" });
    if (message.event === "pause") reports.push({ kind: "paused" });
    if (message.event === "ended") reports.push({ kind: "ended" });
  }
  return reports;
}

/** The active row's player as a bridge: the `<video>` element itself, or the provider
 *  iframe spoken to in its own postMessage dialect. `null` while the row has no player
 *  mounted, or for a provider with no dialect we know. */
export function bridgeFor(root: HTMLElement | null, provider: Provider): PlayerBridge | null {
  const video = root?.querySelector("video");
  if (video) {
    return {
      rewind: () => { video.currentTime = 0; },
      // A refused or interrupted `play()` (autoplay policy, the element replaced
      // mid-request on a row change) is an expected outcome, not an error to log.
      play: () => { video.play().catch(() => undefined); },
      pause: () => { video.pause(); },
      setMuted: (muted) => {
        video.muted = muted;
        if (!muted) video.volume = 1;
      },
    };
  }
  const iframe = root?.querySelector("iframe");
  if (!iframe) return null;
  if (provider === "youtube") {
    const send = (func: string, args: unknown[] = []) => iframe.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), "*");
    return {
      rewind: () => send("seekTo", [0, true]),
      play: () => send("playVideo"),
      pause: () => send("pauseVideo"),
      setMuted: (muted) => send(muted ? "mute" : "unMute"),
    };
  }
  if (provider === "vimeo") {
    const send = (method: string, value?: unknown) => iframe.contentWindow?.postMessage(JSON.stringify(value === undefined ? { method } : { method, value }), VIMEO_ORIGIN);
    return {
      rewind: () => send("setCurrentTime", 0),
      play: () => send("play"),
      pause: () => send("pause"),
      setMuted: (muted) => {
        send("setMuted", muted);
        if (!muted) send("setVolume", 1);
      },
    };
  }
  return null;
}

/**
 * Listens to the active row's player until the returned cleanup runs. A `<video>` is
 * ready at once. An iframe is greeted now and on every `load` (a duplicate is
 * harmless); `afterLoad` ignores it until its next `load`, for an iframe whose `src`
 * just changed, whose outgoing document can still report before it unloads.
 */
export function watchPlayer(root: HTMLElement | null, provider: Provider, afterLoad: boolean, onReport: (report: PlayerReport) => void): () => void {
  const video = root?.querySelector("video");
  if (video) {
    const time = () => onReport({ kind: "time", seconds: video.currentTime, duration: video.duration });
    const playing = () => onReport({ kind: "playing" });
    const paused = () => onReport({ kind: "paused" });
    const ended = () => onReport({ kind: "ended" });
    const events = [["timeupdate", time], ["durationchange", time], ["seeked", time], ["playing", playing], ["pause", paused], ["waiting", paused], ["ended", ended]] as const;
    for (const [name, handler] of events) video.addEventListener(name, handler);
    onReport({ kind: "ready" });
    if (!video.paused && video.readyState > 2) playing();
    return () => {
      for (const [name, handler] of events) video.removeEventListener(name, handler);
    };
  }

  const iframe = root?.querySelector("iframe");
  if (!iframe || provider === "other") return () => undefined;
  let listening = !afterLoad;
  const onMessage = (event: MessageEvent) => {
    if (!listening || event.source !== iframe.contentWindow) return;
    const message = providerMessage(event.data);
    if (!message) return;
    for (const report of providerReports(provider, message)) {
      if (report.kind === "ready" && provider === "vimeo") {
        for (const name of VIMEO_EVENTS) iframe.contentWindow?.postMessage(JSON.stringify({ method: "addEventListener", value: name }), VIMEO_ORIGIN);
      }
      onReport(report);
    }
  };
  const greet = () => {
    if (provider === "youtube") iframe.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: "essential-video-tour", channel: "widget" }), "*");
    else iframe.contentWindow?.postMessage(JSON.stringify({ method: "ping" }), VIMEO_ORIGIN);
  };
  const onLoad = () => {
    listening = true;
    greet();
  };
  window.addEventListener("message", onMessage);
  iframe.addEventListener("load", onLoad);
  if (listening) greet();
  return () => {
    window.removeEventListener("message", onMessage);
    iframe.removeEventListener("load", onLoad);
  };
}
