import type { ReactNode } from "react";

export function ArrowLoop({
  src,
  className = "size-6",
}: {
  src: string;
  className?: string;
}): ReactNode {
  return (
    <span
      data-arrow-loop=""
      aria-hidden="true"
      className={`relative shrink-0 overflow-hidden ${className}`}
    >
      <img
        data-arrow-primary=""
        src={src}
        alt=""
        className="pointer-events-none absolute inset-0 size-full transition-[translate,opacity] duration-200 ease-out group-hover:translate-x-full group-hover:opacity-0 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:opacity-100"
      />
      <img
        data-arrow-secondary=""
        src={src}
        alt=""
        className="pointer-events-none absolute inset-0 size-full -translate-x-full opacity-0 transition-[translate,opacity] duration-200 ease-out group-hover:translate-x-0 group-hover:opacity-100 motion-reduce:transition-none motion-reduce:group-hover:-translate-x-full motion-reduce:group-hover:opacity-0"
      />
    </span>
  );
}
