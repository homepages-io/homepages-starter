"use client";

// Trackpad and wheel handling for the horizontal strips: one axis lock per gesture, so a
// sideways swipe never scrolls the page and a vertical scroll never moves the strip.
import { useEffect, type RefObject } from "react";

export const TRACKPAD_GESTURE_IDLE_MS = 240;

const HORIZONTAL_OVERFLOW_EPSILON = 1;

export type TrackpadWheelDeltas = {
  deltaX: number;
  deltaY: number;
  shiftHorizontal: boolean;
};

export type TrackpadWheelResult = TrackpadWheelDeltas & {
  enabled: boolean;
  ignored: boolean;
  locked: boolean;
  started: boolean;
};

export type CarouselTrackpadOptions = {
  /** Return false while the target is disabled or cannot scroll horizontally. */
  isEnabled?: () => boolean;
  /** Keep native horizontal overflow scrolling available on the target. */
  preserveNativeScroll?: boolean;
  /** Receives every horizontal delta in the current gesture. */
  onHorizontal?: (deltaX: number, event: WheelEvent, started: boolean) => void;
  /** Called when the gesture becomes idle or the listener is cleaned up. */
  onGestureEnd?: () => void;
};

/**
 * Normalise Shift+wheel to the horizontal axis a trackpad uses. The axis decision is
 * deliberately strict: `abs(deltaX) > abs(deltaY)`.
 */
export function getTrackpadWheelDeltas(event: Pick<WheelEvent, "deltaX" | "deltaY" | "shiftKey">): TrackpadWheelDeltas {
  const shiftHorizontal = event.shiftKey && event.deltaX === 0 && event.deltaY !== 0;
  return {
    deltaX: event.deltaX || (shiftHorizontal ? event.deltaY : 0),
    deltaY: shiftHorizontal ? 0 : event.deltaY,
    shiftHorizontal,
  };
}

export function isHorizontalTrackpadGesture(event: Pick<WheelEvent, "deltaX" | "deltaY" | "shiftKey">): boolean {
  const { deltaX, deltaY } = getTrackpadWheelDeltas(event);
  return Math.abs(deltaX) > Math.abs(deltaY);
}

/**
 * Check the live horizontal overflow state instead of relying on a class name.
 * This lets a responsive strip opt out when it becomes a vertical list or when
 * all of its items fit in the viewport.
 */
export function hasHorizontalOverflow(element: HTMLElement): boolean {
  if (element.scrollWidth <= element.clientWidth + HORIZONTAL_OVERFLOW_EPSILON) return false;

  const ownerWindow = element.ownerDocument?.defaultView;
  if (!ownerWindow?.getComputedStyle) return false;
  const overflowX = ownerWindow.getComputedStyle(element).overflowX;
  return overflowX === "auto" || overflowX === "scroll" || overflowX === "overlay";
}

export type TrackpadGestureController = {
  handle: (event: WheelEvent) => TrackpadWheelResult;
  isLocked: () => boolean;
  cleanup: () => void;
};

/**
 * The axis lock. Consumers decide how to apply the result to the event, because
 * native overflow and Embla need different default-prevention rules.
 */
export function createTrackpadGestureController(
  options: Pick<CarouselTrackpadOptions, "isEnabled" | "onHorizontal" | "onGestureEnd"> = {},
): TrackpadGestureController {
  let locked = false;
  let idleTimer: ReturnType<typeof setTimeout> | undefined;

  const endGesture = (): void => {
    if (!locked) return;
    locked = false;
    options.onGestureEnd?.();
  };

  const scheduleIdleRelease = (): void => {
    if (idleTimer !== undefined) clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      idleTimer = undefined;
      endGesture();
    }, TRACKPAD_GESTURE_IDLE_MS);
  };

  const handle = (event: WheelEvent): TrackpadWheelResult => {
    const deltas = getTrackpadWheelDeltas(event);
    const base = {
      ...deltas,
      enabled: true,
      ignored: false,
      locked,
      started: false,
    } satisfies TrackpadWheelResult;

    // Pinch-to-zoom and browser zoom must never enter the carousel gesture.
    if (event.ctrlKey) return { ...base, ignored: true };

    const enabled = options.isEnabled?.() ?? true;
    if (!enabled) {
      endGesture();
      if (idleTimer !== undefined) {
        clearTimeout(idleTimer);
        idleTimer = undefined;
      }
      return { ...base, enabled: false, locked: false };
    }

    const horizontal = Math.abs(deltas.deltaX) > Math.abs(deltas.deltaY);
    let started = false;
    if (!locked && horizontal) {
      locked = true;
      started = true;
    }

    if (locked) {
      scheduleIdleRelease();
      if (horizontal) options.onHorizontal?.(deltas.deltaX, event, started);
    }

    return {
      ...deltas,
      enabled: true,
      ignored: false,
      locked,
      started,
    };
  };

  return {
    handle,
    isLocked: () => locked,
    cleanup: () => {
      if (idleTimer !== undefined) {
        clearTimeout(idleTimer);
        idleTimer = undefined;
      }
      endGesture();
    },
  };
}

/**
 * Attach trackpad handling to a native horizontal strip or a discrete custom
 * carousel. Native horizontal scrolling stays browser-owned when requested;
 * only vertical residue after the horizontal lock is cancelled.
 */
export function attachCarouselTrackpad(
  element: HTMLElement | EventTarget,
  options: CarouselTrackpadOptions = {},
): () => void {
  const controller = createTrackpadGestureController(options);
  const preserveNativeScroll = options.preserveNativeScroll ?? false;

  const onWheel = (event: Event): void => {
    const wheel = event as WheelEvent;
    const result = controller.handle(wheel);
    if (!result.enabled || result.ignored || !result.locked) return;

    // Keep the gesture inside the carousel while preserving native horizontal
    // scrolling for overflow-x-auto strips.
    wheel.stopPropagation();
    if (!preserveNativeScroll || !isHorizontalTrackpadGesture(wheel)) {
      wheel.preventDefault();
    }
  };

  element.addEventListener("wheel", onWheel, { passive: false });
  return () => {
    element.removeEventListener("wheel", onWheel);
    controller.cleanup();
  };
}

/** Attach the axis lock to a native strip without taking over its horizontal scroll. */
export function useNativeCarouselTrackpad(
  ref: RefObject<HTMLElement | null>,
  enabled = true,
): void {
  useEffect(() => {
    const element = ref.current;
    if (!element || !enabled) return undefined;

    return attachCarouselTrackpad(element, {
      preserveNativeScroll: true,
      isEnabled: () => enabled && hasHorizontalOverflow(element),
    });
  }, [enabled, ref]);
}
