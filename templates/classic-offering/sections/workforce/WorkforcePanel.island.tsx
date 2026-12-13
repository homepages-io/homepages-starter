"use client";

// The workforce page: an ink panel with the jobs
// headline and four figures, and beside it three sets of bars. Every figure is the Census
// Bureau's, read live while the memorandum is captured (./lib/workforce.ts); with no answer in
// time a block is left out and the capture goes on without it.

import { type IslandEditor, type IslandServerFrame } from "@homepages/concrete";
import { type ReactElement, useEffect, useRef, useState } from "react";

import { usePrintHold } from "../../components/map/lib/capture";
import type { Coord } from "../../components/map/lib/geo";
import { count, SourceLine } from "../../components/map/Panel";
import { loadWorkforce, type Workforce } from "./lib/workforce";

type Bar = { label: string; value: string; n: number };
const pct = (v: number) => `${String(Math.round(v * 100))}%`;

function Bars({ head, bars }: { head: string; bars: Bar[] }): ReactElement | null {
  if (bars.length === 0) return null;
  const max = Math.max(...bars.map((b) => b.n));
  return (
    <div className="flex flex-col gap-4">
      <p className="type-eyebrow">{head}</p>
      <ul className="flex flex-col">
        {bars.map((b) => (
          <li key={b.label} className="flex flex-col gap-3 border-b border-line py-6">
            <div className="flex items-baseline justify-between gap-10">
              <span className="type-small truncate text-mute">{b.label}</span>
              <span className="type-small tabular text-ink">{b.value}</span>
            </div>
            <div className="h-8 bg-ink" style={{ width: `${String(Math.max(2, Math.round((b.n / max) * 100)))}%` }} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function WorkforcePanel({ center }: { center: Coord | null }): ReactElement {
  const release = usePrintHold();
  const [data, setData] = useState<Workforce | null>(null);
  const identity = JSON.stringify(center);
  const centerRef = useRef(center);
  centerRef.current = center;

  useEffect(() => {
    const at = centerRef.current;
    let live = true;
    if (!at) {
      setData(null);
      release();
      return;
    }
    void loadWorkforce(at).then((loaded) => {
      if (!live) return;
      setData(loaded);
      release();
    });
    return () => {
      live = false;
    };
  }, [identity, release]);

  if (!data) return <div className="absolute inset-0" />;
  const { jobs, rings, commute } = data;
  const zips = jobs?.zips.map((z) => z.zip) ?? [];
  const figures: [string, string][] = [];
  if (jobs) {
    figures.push([zips.length > 2 ? "Jobs in nearby ZIPs" : `Jobs in ${zips.join(" + ")}`, count(jobs.jobs)]);
    figures.push(["Businesses", count(jobs.businesses)]);
  }
  const first = rings[0];
  if (first?.degree != null) figures.push(["Degree holders, 1 mi", pct(first.degree)]);
  if (first?.activeCommute != null) figures.push(["Car-free commuters, 1 mi", pct(first.activeCommute)]);

  return (
    <div className="absolute inset-0 grid grid-cols-[384px_530px] gap-46">
      <div className="on-ink flex flex-col bg-ink p-32">
        <p className="type-eyebrow">The daytime market</p>
        {jobs ? <p className="type-title mt-16">{`${count(Math.floor(jobs.jobs / 1000) * 1000)}+ jobs around the property`}</p> : null}
        <dl className="mt-auto flex flex-col border-b border-white-24">
          {figures.map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-16 border-t border-white-24 py-12">
              <dt className="type-label">{label}</dt>
              <dd className="type-figure tabular">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="flex flex-col gap-18">
        <Bars head="Jobs by ZIP code" bars={(jobs?.zips ?? []).slice(0, 3).map((z) => ({ label: z.name, value: count(z.jobs), n: z.jobs }))} />
        <Bars
          head="Adults with a bachelor’s degree or higher"
          bars={rings.flatMap((r) => (r.degree === null ? [] : [{ label: `Within ${String(r.miles)} mile${r.miles === 1 ? "" : "s"}`, value: pct(r.degree), n: r.degree }]))}
        />
        <Bars head="How people within a mile get to work" bars={commute.map((c) => ({ label: c.label, value: pct(c.share), n: c.share }))} />
        <SourceLine
          parts={[
            "Sources: U.S. Census Bureau,",
            jobs ? `County Business Patterns ${data.cbpYear} (ZIP codes ${zips.join(", ")}: the property's own and those centred within a mile);` : "",
            `American Community Survey ${data.acsSpan}.`,
          ].filter(Boolean)}
        />
      </div>
    </div>
  );
}

export const editor = { live: true } satisfies IslandEditor;
export const serverFrame = false satisfies IslandServerFrame<typeof editor>;
