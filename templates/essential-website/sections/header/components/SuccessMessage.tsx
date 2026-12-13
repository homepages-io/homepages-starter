"use client";

import type { ReactNode } from "react";

import { PRIMARY_BUTTON_CLASS } from "../lib/form-classes";

/** What a sent form leaves in its place: the confirmation and a button that closes the dialog. */
export function SuccessMessage({ message, onClose }: { message: string; onClose: () => void }): ReactNode {
  return (
    <div className="flex flex-col gap-6 pt-2">
      <p className="text-base leading-[1.4] text-ink">{message}</p>
      <button type="button" className={PRIMARY_BUTTON_CLASS} onClick={onClose}>Close</button>
    </div>
  );
}
