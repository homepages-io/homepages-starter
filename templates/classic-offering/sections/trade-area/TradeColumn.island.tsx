"use client";

// The trade area's column under its title: one line on the people within a mile, then the
// seven Census figures for the 1, 3 and 5-mile rings, and the source line. Read live from
// the Census Bureau while the memorandum is captured (./lib/census.ts); with no answer in
// time, the column is left out and the capture goes on without it.

import { type IslandEditor, type IslandServerFrame } from "@homepages/concrete";
import { type ReactElement, useEffect, useRef, useState } from "react";

import { usePrintHold } from "../../components/map/lib/capture";
import type { Coord } from "../../components/map/lib/geo";
import { count, SourceLine } from "../../components/map/Panel";
import { ACS_SPAN, loadRings, type RingFigures } from "./lib/census";

type Props = { center: Coord | null };

const money = (v: number | null) => (v === null ? "" : `$${count(v)}`);
const pct = (v: number | null) => (v === null ? "" : `${String(Math.round(v * 100))}%`);

const ROWS: { label: string; value: (r: RingFigures) => string }[] = [
  { label: "Population", value: (r) => count(r.population) },
  { label: "Households", value: (r) => count(r.households) },
  { label: "Average household income", value: (r) => money(r.income) },
  { label: "Bachelor’s degree or higher", value: (r) => pct(r.degree) },
  { label: "Commute by transit, walk or bike", value: (r) => pct(r.activeCommute) },
  { label: "Work from home", value: (r) => pct(r.workFromHome) },
  { label: "Renter households", value: (r) => pct(r.renters) },
];

/** The line over the table, from the 1-mile ring's own figures. */
function lede(r: RingFigures): string {
  const income = r.income === null ? null : `$${count(Math.round(r.income / 1000))}K average household income`;
  const degree = r.degree === null ? null : `${pct(r.degree)} of adults hold a degree`;
  const parts = [income, degree].filter(Boolean);
  return parts.length ? `Within a mile: ${parts.join(", and ")}.` : "";
}

export default function TradeColumn({ center }: Props): ReactElement {
  const release = usePrintHold();
  const [rings, setRings] = useState<RingFigures[] | null>(null);

  const identity = JSON.stringify(center);
  const centerRef = useRef(center);
  centerRef.current = center;

  useEffect(() => {
    const at = centerRef.current;
    let live = true;
    if (!at) {
      setRings(null);
      release();
      return;
    }
    void loadRings(at).then((loaded) => {
      if (!live) return;
      setRings(loaded?.rings ?? null);
      release();
    });
    return () => {
      live = false;
    };
  }, [identity, release]);

  const first = rings?.[0];
  if (!rings || !first) return <div className="absolute inset-0" />;
  return (
    <div className="absolute inset-0 flex flex-col">
      <p className="flex items-baseline gap-12">
        <span className="type-big tabular">{count(first.population)}</span>
        <span className="type-body text-mute">People within 1 mile</span>
      </p>
      <p className="type-lede mt-12 text-ink">{lede(first)}</p>
      <table className="mt-24 w-full border-collapse">
        <thead>
          <tr className="border-b border-ink">
            <th className="w-auto" />
            {rings.map((r) => (
              <th key={r.miles} className="type-label w-80 pb-8 text-right">
                {r.miles === 1 ? "1 mile" : `${String(r.miles)} miles`}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.label} className="border-b border-line">
              <td className="type-body py-8 pr-8 text-left">{row.label}</td>
              {rings.map((r) => (
                <td key={r.miles} className="type-body py-8 text-right tabular">
                  {row.value(r)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <SourceLine parts={[`U.S. Census Bureau, American Community Survey ${ACS_SPAN} 5-year estimates, by block group; a block group is counted when its centre is inside the ring.`]} />
    </div>
  );
}

// Live: the author moves the property and watches the figures follow.
export const editor = { live: true } satisfies IslandEditor;

// No server frame: the figures are read in the browser, so the server has none to draw.
export const serverFrame = false satisfies IslandServerFrame<typeof editor>;
