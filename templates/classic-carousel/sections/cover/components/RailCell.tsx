import type { ReactNode } from "react";

// One cell of the spec rail: an icon beside its figure.
export function RailCell({ icon, children }: { icon: ReactNode; children: ReactNode }): ReactNode {
  return (
    <div className="flex items-center gap-[16px] font-normal">
      {icon}
      <span>{children}</span>
    </div>
  );
}
