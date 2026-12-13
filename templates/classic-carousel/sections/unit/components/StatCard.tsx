import type { ReactNode } from "react";

// One of the residence slide's three stat cards: a figure, its unit, its label.
export function StatCard({ value, label, unit }: { value: ReactNode; label: string; unit?: string }): ReactNode {
  return (
    <div className="bg-blue px-[26px] pb-[26px] pt-[24px]">
      <div className="text-stat font-medium leading-none tracking-[-1.1px]">
        {value}
        {unit === undefined ? null : <span className="text-[21px] tracking-normal"> {unit}</span>}
      </div>
      <div className="mt-[10px] text-[21px] text-grey">{label}</div>
    </div>
  );
}
