"use client";

import type { ReactNode } from "react";

/** One of the dialog's first-view options: an icon, a title and a line, the whole card the button. */
export function ChoiceCard({ icon, title, description, onClick }: {
  icon: string;
  title: string;
  description: string;
  onClick: () => void;
}): ReactNode {
  return (
    <button
      type="button"
      className="flex w-full cursor-pointer flex-col items-start gap-4 rounded-control bg-surface p-4 text-left focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-muted lg:h-37.5 lg:justify-between lg:gap-0 lg:p-5 lg:hover:bg-divider"
      onClick={onClick}
    >
      <img src={icon} alt="" className="h-6 w-6 object-contain" />
      <span className="flex w-full flex-col gap-2">
        <span className="flex min-w-0 flex-1 flex-col gap-2">
          <span className="text-base font-medium leading-[1.4] text-ink lg:text-lg bp1440:text-subtitle">{title}</span>
          <span className="text-small leading-[1.4] text-ink/40">{description}</span>
        </span>
      </span>
    </button>
  );
}
