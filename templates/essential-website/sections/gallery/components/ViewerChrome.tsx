"use client";

import type { ReactNode } from "react";

import closeLightIcon from "../assets/close-light.svg";
import { CHROME_FADE } from "../lib/viewer-motion";

/** Below `lg`, the viewer's counter and close button, faded with the rest of the chrome. */
export function ViewerChrome({
  count,
  active,
  chrome,
  onClose,
}: {
  count: number;
  active: number;
  chrome: boolean;
  onClose: () => void;
}): ReactNode {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 lg:hidden" aria-hidden={!chrome}>
      <div className={`relative px-4 pt-6 md:px-5 ${CHROME_FADE} ${chrome ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`}>
        <div className="flex items-center justify-between">
          <p className="rounded-control bg-background px-3 py-1 text-small leading-[1.4] text-ink">
            {active + 1} / {count}
          </p>
          <button
            type="button"
            aria-label="Close photo viewer"
            tabIndex={chrome ? 0 : -1}
            onClick={(event) => {
              event.stopPropagation();
              onClose();
            }}
            className="grid size-6 shrink-0 place-items-center rounded-control text-background transition-colors hover:bg-background/10 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-background"
          >
            <img src={closeLightIcon} alt="" aria-hidden="true" className="size-full" />
          </button>
        </div>
      </div>
    </div>
  );
}
