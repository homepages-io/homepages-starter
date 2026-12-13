// The median household income within half a mile, from the Census Bureau: a median of medians
// means nothing, so the block groups' household counts by income bracket are pooled and the
// median read off the pool, as the Bureau does (linear inside the bracket).

import { sharedJson } from "../../../components/map/lib/fetch";
import type { Coord } from "../../../components/map/lib/geo";
import { ACS_YEAR, blockGroupsAround, CENSUS_KEY } from "../../trade-area/lib/census";

// B19001_002E to _017E: each bracket's lower edge, in dollars; the last is open.
const EDGES = [0, 10_000, 15_000, 20_000, 25_000, 30_000, 35_000, 40_000, 45_000, 50_000, 60_000, 75_000, 100_000, 125_000, 150_000, 200_000] as const;
const NAMES = EDGES.map((_, i) => `B19001_${String(i + 2).padStart(3, "0")}E`);

export type Income = { figure: string; miles: number };

/** The median of pooled brackets, as it prints: "$151K"; past the open bracket's edge, "$200K+". */
function median(counts: readonly number[]): string | null {
  const total = counts.reduce((t, n) => t + n, 0);
  if (total === 0) return null;
  let before = 0;
  for (let i = 0; i < counts.length; i++) {
    const n = counts[i] ?? 0;
    if (before + n >= total / 2 && n > 0) {
      const low = EDGES[i] ?? 0;
      const high = EDGES[i + 1];
      if (high === undefined) return "$200K+";
      return `$${String(Math.round((low + ((total / 2 - before) / n) * (high - low)) / 1000))}K`;
    }
    before += n;
  }
  return null;
}

/** The median within half a mile, or within a mile where no block group is that close. */
export async function medianIncome(center: Coord): Promise<Income | null> {
  const all = await blockGroupsAround(center);
  for (const miles of [0.5, 1]) {
    const groups = all.filter((g) => g.miles <= miles);
    if (groups.length === 0) continue;
    const counties = [...new Set(groups.map((g) => `${g.state}:${g.county}`))];
    const tables = await Promise.all(
      counties.map((c) => {
        const [state, county] = c.split(":");
        return sharedJson<string[][]>(
          `https://api.census.gov/data/${String(ACS_YEAR)}/acs/acs5?get=${NAMES.join(",")}&for=block%20group:*&in=state:${state ?? ""}%20county:${county ?? ""}%20tract:*&key=${CENSUS_KEY}`,
        );
      }),
    );
    const wanted = new Set(groups.map((g) => g.geoid));
    const counts: number[] = EDGES.map(() => 0);
    for (const [head, ...rows] of tables) {
      if (!head) continue;
      const col = (name: string) => head.indexOf(name);
      for (const r of rows) {
        if (!wanted.has(`${r[col("state")] ?? ""}${r[col("county")] ?? ""}${r[col("tract")] ?? ""}${r[col("block group")] ?? ""}`)) continue;
        NAMES.forEach((name, i) => {
          counts[i] = (counts[i] ?? 0) + Math.max(0, Number(r[col(name)]) || 0);
        });
      }
    }
    const figure = median(counts);
    if (figure) return { figure, miles };
  }
  return null;
}
