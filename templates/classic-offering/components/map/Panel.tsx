"use client";

// The column beside a map, as the islands draw it once their data is in: an ink rule, a
// row of up to three figures, ruled lists under block heads, and the source line at the
// foot. A block whose data never came is left out, never drawn empty.

import type { ReactNode } from "react";

export type Stat = { figure: string; caption: string };

/** Up to three key figures in a row, under the column's ink rule. */
export function Stats({ stats }: { stats: readonly Stat[] }): ReactNode {
  if (stats.length === 0) return null;
  return (
    <div className="grid grid-cols-3 gap-x-16">
      {stats.map((s) => (
        <div key={s.caption} className="flex flex-col gap-6">
          <p className="type-figure tabular">{s.figure}</p>
          <p className="type-small text-mute">{s.caption}</p>
        </div>
      ))}
    </div>
  );
}

export type Row = { key: string; label: string; value: string; swatch?: string };

/** A block head and its ruled rows: a name at the left, a figure or a time at the right. */
export function RuledList({ head, rows, muted = false }: { head: string; rows: readonly Row[]; muted?: boolean }): ReactNode {
  if (rows.length === 0) return null;
  return (
    <div className="flex flex-col">
      <p className="type-head">{head}</p>
      <ul className="mt-8 flex flex-col">
        {rows.map((r) => (
          <li key={r.key} className="flex items-baseline gap-12 border-b border-line py-6">
            {r.swatch ? <span className={`size-8 shrink-0 self-center rounded-full ${r.swatch}`} /> : null}
            <span className="type-body min-w-0 flex-1 truncate">{r.label}</span>
            <span className={muted ? "type-body shrink-0 tabular text-mute" : "type-strong shrink-0 tabular"}>{r.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The sources of every figure the column printed, at its foot. */
export function SourceLine({ parts }: { parts: readonly string[] }): ReactNode {
  if (parts.length === 0) return null;
  return <p className="type-small mt-auto text-mute">{parts.join(" ")}</p>;
}

/** "Nov 2026": when a live source was read, which is when the memorandum was made. */
export function readMonth(): string {
  return new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

/** A whole number with thousands separators. */
export function count(n: number): string {
  return Math.round(n).toLocaleString("en-US");
}
