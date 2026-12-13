"use client";

// Pan and zoom for the fullscreen floor plan (wheel, pinch, drag, keys), written straight to
// the surface's transform so high-frequency input never re-renders the section.

type Point = { x: number; y: number };
type View = Point & { scale: number };

const MIN_SCALE = 1;
const MAX_SCALE = 2;
const WHEEL_SENSITIVITY = 0.0012;
const WHEEL_SMOOTHING_MS = 28;

/** Attaches to the viewer; returns its detach. Keys bind on the enclosing dialog. */
export function attachFloorplanZoom(viewport: HTMLElement, surface: HTMLElement): () => void {
  const keyboardTarget = viewport.closest<HTMLElement>('[role="dialog"]') ?? viewport;
  let current: View = { scale: MIN_SCALE, x: 0, y: 0 };
  let target = current;
  let width = viewport.clientWidth;
  let height = viewport.clientHeight;
  let frame = 0;
  let lastFrameAt = 0;
  let direct = false;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pointers = new Map<number, Point>();
  let gesture: { view: View; center: Point; distance: number } | null = null;

  function constrain(view: View): View {
    return {
      scale: view.scale,
      x: Math.max(width * (1 - view.scale), Math.min(0, view.x)),
      y: Math.max(height * (1 - view.scale), Math.min(0, view.y)),
    };
  }

  function render(): void {
    surface.style.transform = `translate3d(${current.x}px, ${current.y}px, 0) scale(${current.scale})`;
    viewport.dataset.zoomScale = String(current.scale);
    viewport.style.cursor = current.scale > MIN_SCALE
      ? pointers.size > 0 ? "grabbing" : "grab"
      : "default";
  }

  function draw(): void {
    // A frame's timestamp can precede the input that scheduled it; use the same clock as schedule.
    const now = performance.now();
    frame = 0;
    const progress = direct || reducedMotion.matches
      ? 1
      : 1 - Math.exp(-(now - lastFrameAt) / WHEEL_SMOOTHING_MS);
    lastFrameAt = now;
    current = {
      scale: current.scale + (target.scale - current.scale) * progress,
      x: current.x + (target.x - current.x) * progress,
      y: current.y + (target.y - current.y) * progress,
    };
    const settled = Math.abs(target.scale - current.scale) < 0.0001
      && Math.abs(target.x - current.x) < 0.05
      && Math.abs(target.y - current.y) < 0.05;
    if (settled) current = target;
    render();
    if (!settled) frame = window.requestAnimationFrame(draw);
  }

  function schedule(immediate: boolean): void {
    direct = immediate;
    if (frame) return;
    lastFrameAt = performance.now();
    frame = window.requestAnimationFrame(draw);
  }

  function localPoint(clientX: number, clientY: number): Point {
    const bounds = viewport.getBoundingClientRect();
    return { x: clientX - bounds.left, y: clientY - bounds.top };
  }

  function zoomAt(scale: number, point: Point): void {
    const boundedScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale));
    const ratio = boundedScale / current.scale;
    target = constrain({
      scale: boundedScale,
      x: point.x - (point.x - current.x) * ratio,
      y: point.y - (point.y - current.y) * ratio,
    });
  }

  function onWheel(event: WheelEvent): void {
    event.preventDefault();
    if (pointers.size > 0) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? height : 1;
    const pixels = event.deltaY * unit;
    if (!Number.isFinite(pixels) || pixels === 0) return;
    // Pixel deltas retain subpixel precision; coarse wheels and trackpad pinch share the same scale.
    const sensitivity = event.ctrlKey ? WHEEL_SENSITIVITY * 4 : WHEEL_SENSITIVITY;
    const change = Math.max(-0.16, Math.min(0.16, -pixels * sensitivity));
    zoomAt(target.scale * Math.exp(change), localPoint(event.clientX, event.clientY));
    schedule(false);
  }

  function touchGeometry(): { center: Point; distance: number } {
    const [first, second] = [...pointers.values()];
    if (!second) return { center: first!, distance: 0 };
    return {
      center: { x: (first!.x + second.x) / 2, y: (first!.y + second.y) / 2 },
      distance: Math.hypot(first!.x - second.x, first!.y - second.y),
    };
  }

  function rebaseGesture(): void {
    gesture = pointers.size > 0 ? { view: target, ...touchGeometry() } : null;
  }

  function onPointerDown(event: PointerEvent): void {
    if (event.button !== 0 || pointers.size >= 2) return;
    event.preventDefault();
    if (pointers.size === 0) target = current; // Stop wheel easing where the user grabs the image.
    viewport.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, localPoint(event.clientX, event.clientY));
    rebaseGesture();
    viewport.focus({ preventScroll: true });
    schedule(true);
  }

  function onPointerMove(event: PointerEvent): void {
    if (!pointers.has(event.pointerId) || !gesture) return;
    event.preventDefault();
    pointers.set(event.pointerId, localPoint(event.clientX, event.clientY));
    const { center, distance } = touchGeometry();
    const scale = gesture.distance > 0
      ? Math.max(MIN_SCALE, Math.min(MAX_SCALE, gesture.view.scale * distance / gesture.distance))
      : gesture.view.scale;
    const ratio = scale / gesture.view.scale;
    target = constrain({
      scale,
      x: center.x - (gesture.center.x - gesture.view.x) * ratio,
      y: center.y - (gesture.center.y - gesture.view.y) * ratio,
    });
    // Rebase at the limits so reversing a pinch responds immediately, without gesture overshoot.
    rebaseGesture();
    schedule(true);
  }

  function onPointerEnd(event: PointerEvent): void {
    if (!pointers.delete(event.pointerId)) return;
    rebaseGesture();
    if (viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId);
    schedule(true);
  }

  function onKeyDown(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const offsets: Record<string, Point> = {
      ArrowLeft: { x: 48, y: 0 },
      ArrowRight: { x: -48, y: 0 },
      ArrowUp: { x: 0, y: 48 },
      ArrowDown: { x: 0, y: -48 },
    };
    const offset = offsets[event.key];
    if (offset) {
      if (!viewport.contains(event.target as Node)) return;
      target = constrain({ ...target, x: target.x + offset.x, y: target.y + offset.y });
    } else if (event.key === "+" || event.key === "=" || event.key === "-") {
      zoomAt(target.scale * Math.exp(event.key === "-" ? -0.08 : 0.08), { x: width / 2, y: height / 2 });
    } else if (event.key === "0" || event.key === "Home") {
      target = { scale: MIN_SCALE, x: 0, y: 0 };
    } else {
      return;
    }
    event.preventDefault();
    schedule(false);
  }

  const observer = new ResizeObserver(() => {
    const nextWidth = viewport.clientWidth;
    const nextHeight = viewport.clientHeight;
    if (nextWidth === width && nextHeight === height) return;
    current = {
      ...current,
      x: width > 0 ? current.x * nextWidth / width : 0,
      y: height > 0 ? current.y * nextHeight / height : 0,
    };
    width = nextWidth;
    height = nextHeight;
    current = constrain(current);
    target = current;
    rebaseGesture();
    schedule(true);
  });

  observer.observe(viewport);
  viewport.addEventListener("wheel", onWheel, { passive: false });
  viewport.addEventListener("pointerdown", onPointerDown);
  viewport.addEventListener("pointermove", onPointerMove);
  viewport.addEventListener("pointerup", onPointerEnd);
  viewport.addEventListener("pointercancel", onPointerEnd);
  viewport.addEventListener("lostpointercapture", onPointerEnd);
  keyboardTarget.addEventListener("keydown", onKeyDown);
  render();

  return () => {
    window.cancelAnimationFrame(frame);
    observer.disconnect();
    viewport.removeEventListener("wheel", onWheel);
    viewport.removeEventListener("pointerdown", onPointerDown);
    viewport.removeEventListener("pointermove", onPointerMove);
    viewport.removeEventListener("pointerup", onPointerEnd);
    viewport.removeEventListener("pointercancel", onPointerEnd);
    viewport.removeEventListener("lostpointercapture", onPointerEnd);
    keyboardTarget.removeEventListener("keydown", onKeyDown);
    for (const pointerId of pointers.keys()) {
      if (viewport.hasPointerCapture(pointerId)) viewport.releasePointerCapture(pointerId);
    }
  };
}
