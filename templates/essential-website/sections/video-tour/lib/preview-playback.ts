// The strip's muted preview: the first ten seconds of the active row, then its poster.
// Its progress reads a clock the player's reports keep (`./provider.ts`): a provider
// iframe reports its time a few times a second at most, so between reports the clock
// runs on from the last one while the player is playing.

/** The preview's length cap; the fullscreen player plays the whole video. */
export const PREVIEW_MAX_SECONDS = 10;

/** The preview's length: the video's own when shorter, the cap when the duration is unknown. */
export function previewDuration(duration: number, maxSeconds: number): number {
  if (!Number.isFinite(duration) || duration <= 0) return maxSeconds;
  return Math.min(duration, maxSeconds);
}

/** The preview's progress bar, 0 to 1, against the capped length. */
export function previewProgress(currentTime: number, duration: number, maxSeconds: number): number {
  const cap = previewDuration(duration, maxSeconds);
  if (cap <= 0) return 0;
  return Math.min(1, Math.max(0, currentTime / cap));
}

export function previewHasEnded(currentTime: number, duration: number, maxSeconds: number): boolean {
  return currentTime >= previewDuration(duration, maxSeconds);
}

/** The player's position as last reported, and since when (ms) it has played on; `null` while held. */
export type PlaybackClock = { seconds: number; duration: number; since: number | null };

export const STOPPED_CLOCK: PlaybackClock = { seconds: 0, duration: Number.NaN, since: null };

/** The position at `now` (ms): the last report, run on while playing. */
export function clockSeconds(clock: PlaybackClock, now: number): number {
  return clock.since === null ? clock.seconds : clock.seconds + Math.max(0, now - clock.since) / 1000;
}

export function clockPlaying(clock: PlaybackClock, now: number): PlaybackClock {
  return clock.since === null ? { ...clock, since: now } : clock;
}

export function clockHeld(clock: PlaybackClock, now: number): PlaybackClock {
  return { ...clock, seconds: clockSeconds(clock, now), since: null };
}

/** A reported position replaces the run-on one; an unknown duration keeps the last known. */
export function clockSynced(clock: PlaybackClock, seconds: number, duration: number, now: number): PlaybackClock {
  return {
    seconds,
    duration: Number.isFinite(duration) && duration > 0 ? duration : clock.duration,
    since: clock.since === null ? null : now,
  };
}
