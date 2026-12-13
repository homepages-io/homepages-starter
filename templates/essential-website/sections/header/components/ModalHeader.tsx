"use client";

import type { ReactNode } from "react";

import closeIcon from "@/assets/close.svg";

/** A dialog view's title, line and close button. `data-modal-close` is where the dialog puts focus on open. */
export function ModalHeader({ title, description, onClose, contentClassName, titleClassName }: {
  title: string;
  description: string;
  onClose: () => void;
  contentClassName?: string;
  titleClassName?: string;
}): ReactNode {
  return (
    <div className="flex w-full items-start justify-between gap-3">
      <div className={`flex min-w-0 flex-1 flex-col gap-2 text-ink bp390:w-75 bp390:flex-none bp512:w-auto bp512:flex-1 lg:flex-1 lg:w-auto bp1440:gap-3 ${contentClassName ?? ""}`}>
        <h2 className={`text-subtitle font-medium leading-[1.3] lg:text-[1.75rem] lg:leading-[1.2] bp1440:text-[2.5rem] bp1440:leading-[1.2] ${titleClassName ?? ""}`}>{title}</h2>
        <p className="text-base leading-[1.4]">{description}</p>
      </div>
      <button
        type="button"
        data-modal-close
        className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-control lg:size-8 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink"
        aria-label="Close contact dialog"
        onClick={onClose}
      >
        <img src={closeIcon} alt="" className="size-6 lg:size-8" />
      </button>
    </div>
  );
}
