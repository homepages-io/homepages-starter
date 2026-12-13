type ClosestTarget = { closest: (selector: string) => unknown };

/** Whether a click closes the viewer: only on the empty backdrop, never on a control, the photo or its caption. */
export function closesViewer(target: ClosestTarget | null): boolean {
  if (!target) return false;
  if (target.closest("button")) return false;
  if (target.closest(".gallery-viewer-frame, .gallery-viewer-caption, img")) return false;
  return true;
}
