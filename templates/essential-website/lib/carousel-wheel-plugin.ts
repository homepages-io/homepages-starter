"use client";

import { WheelGesturesPlugin } from "embla-carousel-wheel-gestures";

import {
  createTrackpadGestureController,
  getTrackpadWheelDeltas,
} from "./carousel-trackpad";

type EmblaWheelPlugin = ReturnType<typeof WheelGesturesPlugin>;
type EmblaWheelPluginEnabled = () => boolean;

const normalizedWheelEvents = new WeakSet<WheelEvent>();

function createHorizontalWheelEvent(root: HTMLElement, event: WheelEvent, deltaX: number): WheelEvent {
  const init: WheelEventInit = {
    bubbles: true,
    cancelable: true,
    composed: event.composed,
    ctrlKey: event.ctrlKey,
    deltaMode: event.deltaMode,
    deltaX,
    deltaY: 0,
    deltaZ: event.deltaZ,
    detail: event.detail,
    metaKey: event.metaKey,
    shiftKey: false,
  };
  const ownerWindow = root.ownerDocument.defaultView;
  if (!ownerWindow?.WheelEvent) {
    throw new Error("WheelEvent is required for trackpad carousel gestures");
  }
  return new ownerWindow.WheelEvent("wheel", init);
}

/**
 * Embla adapter for the official wheel-gestures plugin. The guard is attached
 * before the plugin so vertical momentum and Ctrl+wheel never reach its
 * listener accidentally.
 */
export function carouselWheelPlugin(
  isEnabled?: EmblaWheelPluginEnabled,
): EmblaWheelPlugin {
  const official = WheelGesturesPlugin({ forceWheelAxis: "x" });
  let cleanupGuard = (): void => {};

  return {
    ...official,
    init(api, optionsHandler) {
      cleanupGuard();
      const root = api.rootNode();
      const controller = createTrackpadGestureController({
        isEnabled,
      });

      const onWheel = (event: Event): void => {
        const wheel = event as WheelEvent;

        // Ctrl+wheel belongs to browser zoom/pinch. Stop the official listener
        // on this node without preventing the browser default.
        if (wheel.ctrlKey) {
          wheel.stopImmediatePropagation();
          return;
        }

        if (normalizedWheelEvents.has(wheel)) {
          if (controller.isLocked()) wheel.stopPropagation();
          return;
        }

        const result = controller.handle(wheel);
        if (!result.enabled || result.ignored) {
          if (isEnabled && !result.enabled) wheel.stopImmediatePropagation();
          return;
        }

        if (!result.locked) return;
        wheel.stopPropagation();

        if (result.shiftHorizontal && result.deltaX !== 0) {
          // Embla's wheel plugin does not map Shift+wheel. Replace it
          // with a horizontal event after blocking the original listener.
          wheel.preventDefault();
          wheel.stopImmediatePropagation();
          const replacement = createHorizontalWheelEvent(root, wheel, result.deltaX);
          normalizedWheelEvents.add(replacement);
          root.dispatchEvent(replacement);
          normalizedWheelEvents.delete(replacement);
          return;
        }

        // The official plugin prevents the dominant horizontal event itself;
        // this extra prevention is for the vertical tail of a locked gesture.
        if (!getTrackpadWheelDeltas(wheel).deltaX ||
            Math.abs(getTrackpadWheelDeltas(wheel).deltaX) <= Math.abs(getTrackpadWheelDeltas(wheel).deltaY)) {
          wheel.preventDefault();
        }
      };

      root.addEventListener("wheel", onWheel, { passive: false });
      official.init(api, optionsHandler);
      cleanupGuard = () => {
        root.removeEventListener("wheel", onWheel);
        controller.cleanup();
      };
    },
    destroy() {
      cleanupGuard();
      cleanupGuard = () => {};
      official.destroy();
    },
  };
}
