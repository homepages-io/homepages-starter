import type { ReactElement } from "react";

import { encodeQr, qrPath, QR_MAX_BYTES, utf8Bytes } from "../lib/qr";

// The back cover's QR code, drawn from a URL. Vector end to end: the symbol is one SVG path,
// so the print PDF carries it as paths and a phone reads it from the paper, never a bitmap.
// The root is a `<svg viewBox="0 0 320 320">` with no size of its own: the caller sizes and
// places the box (`size-120`). Place it with a transform rather than `left`/`top`: Blink
// snaps a root <svg>'s paint origin to whole CSS px when it prints, a transform it does not.
//
// Back to front: the ground (the well's own colour), then the symbol in a 296.96 box inset
// 11.52, in ink. `lib/qr.ts` picks the smallest version, 1 to 10, that holds the URL at error
// correction level H. A URL longer than `QR_MAX_BYTES` renders nothing, as an empty one does,
// rather than throw out of a print render.

/** The geometry, in viewBox units. Literals, not arithmetic: 320 - 296.96 is not 23.04 in floating point. */
const BOX = 320;
const SYMBOL = 296.96;
const SYMBOL_INSET = 11.52;

export interface QrCodeProps {
  /** Where the code points. Empty, blank, null or undefined: nothing is rendered. */
  url: string | null | undefined;
  /** For the caller's sizing and placement. */
  className?: string;
}

export function QrCode({ url, className }: QrCodeProps): ReactElement | null {
  const text = url?.trim() ?? "";
  if (text === "" || utf8Bytes(text).length > QR_MAX_BYTES) return null;

  const { size, modules } = encodeQr(text);

  // The squares are drawn in module units and scaled: exact integers in the path, one
  // number (rounded to six places) in the transform.
  const moduleSize = Number((SYMBOL / size).toFixed(6));
  const symbolTransform = `translate(${SYMBOL_INSET} ${SYMBOL_INSET}) scale(${moduleSize})`;

  return (
    <svg viewBox={`0 0 ${BOX} ${BOX}`} aria-hidden="true" className={className}>
      <rect width={BOX} height={BOX} className="fill-ground" />
      <path d={qrPath({ size, modules })} transform={symbolTransform} className="fill-ink" />
    </svg>
  );
}
