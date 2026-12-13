import assert from "node:assert/strict";
import { test } from "node:test";

import {
  attachCarouselTrackpad,
  createTrackpadGestureController,
  getTrackpadWheelDeltas,
  hasHorizontalOverflow,
  TRACKPAD_GESTURE_IDLE_MS,
} from "./carousel-trackpad";

type WheelInit = { deltaX?: number; deltaY?: number; shiftKey?: boolean; ctrlKey?: boolean };

function wheel({ deltaX = 0, deltaY = 0, shiftKey = false, ctrlKey = false }: WheelInit = {}): WheelEvent {
  const event = new Event("wheel", { bubbles: true, cancelable: true });
  Object.defineProperties(event, {
    ctrlKey: { configurable: true, value: ctrlKey },
    deltaX: { configurable: true, value: deltaX },
    deltaY: { configurable: true, value: deltaY },
    deltaZ: { configurable: true, value: 0 },
    deltaMode: { configurable: true, value: 0 },
    shiftKey: { configurable: true, value: shiftKey },
  });
  return event as WheelEvent;
}

// Node has no DOM: an EventTarget stands in for the strip, which is all the listener touches.
const strip = (): HTMLElement => new EventTarget() as HTMLElement;

void test("vertical wheel scrolling stays free until a horizontal gesture locks", () => {
  const element = strip();
  const cleanup = attachCarouselTrackpad(element, { preserveNativeScroll: true });

  const vertical = wheel({ deltaX: 2, deltaY: 80 });
  element.dispatchEvent(vertical);
  assert.equal(vertical.defaultPrevented, false);

  const horizontal = wheel({ deltaX: 50, deltaY: 2 });
  element.dispatchEvent(horizontal);
  assert.equal(horizontal.defaultPrevented, false);

  const tail = wheel({ deltaX: 0, deltaY: 30 });
  element.dispatchEvent(tail);
  assert.equal(tail.defaultPrevented, true);

  cleanup();
});

void test("Shift+wheel turns horizontal, Ctrl+wheel is ignored, and the lock idles out", async () => {
  const horizontal: number[] = [];
  let ended = 0;
  const controller = createTrackpadGestureController({
    onHorizontal: (deltaX) => horizontal.push(deltaX),
    onGestureEnd: () => {
      ended += 1;
    },
  });

  const shiftResult = controller.handle(wheel({ deltaY: 48, shiftKey: true }));
  assert.equal(shiftResult.shiftHorizontal, true);
  assert.equal(shiftResult.deltaX, 48);
  assert.deepEqual(horizontal, [48]);

  assert.equal(controller.handle(wheel({ deltaX: 80, ctrlKey: true })).ignored, true);
  assert.deepEqual(horizontal, [48]);

  await new Promise((resolve) => setTimeout(resolve, TRACKPAD_GESTURE_IDLE_MS + 20));
  assert.equal(ended, 1);
  assert.equal(controller.handle(wheel({ deltaY: 40 })).locked, false);
  controller.cleanup();
});

void test("a disabled strip and a cleaned-up listener leave events untouched", () => {
  const element = strip();
  let enabled = true;
  const cleanup = attachCarouselTrackpad(element, { preserveNativeScroll: false, isEnabled: () => enabled });

  element.dispatchEvent(wheel({ deltaX: 40 }));
  enabled = false;
  const disabled = wheel({ deltaY: 40 });
  element.dispatchEvent(disabled);
  assert.equal(disabled.defaultPrevented, false);

  cleanup();
  const afterCleanup = wheel({ deltaY: 40 });
  element.dispatchEvent(afterCleanup);
  assert.equal(afterCleanup.defaultPrevented, false);
});

void test("a strip that does not overflow is skipped", () => {
  assert.equal(hasHorizontalOverflow({ scrollWidth: 100, clientWidth: 100 } as HTMLElement), false);
  assert.deepEqual(getTrackpadWheelDeltas(wheel({ deltaX: 1, deltaY: 3 })), {
    deltaX: 1,
    deltaY: 3,
    shiftHorizontal: false,
  });
});
