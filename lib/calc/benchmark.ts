/** Pure benchmark math, safe for client and server. */
type Pooled = { spend: number; views: number; reach: number; engagements: number; posts: number };

export type Benchmark = { campaigns: number; er: number | null; cpe: number | null; cpm: number | null };

/** Pooled ratios across campaigns that have post data (sums first, then divide, so big campaigns weigh more). */
export function benchmarkFrom(others: Pooled[]): Benchmark | null {
  const t = others.filter((o) => o.posts > 0);
  if (t.length === 0) return null;
  const sum = (k: "spend" | "views" | "reach" | "engagements") => t.reduce((s, o) => s + o[k], 0);
  const spend = sum("spend"), views = sum("views"), reach = sum("reach"), eng = sum("engagements");
  const base = views > 0 ? views : reach;
  return {
    campaigns: t.length,
    er: base > 0 ? (eng / base) * 100 : null,
    cpe: eng > 0 ? spend / eng : null,
    cpm: views > 0 ? (spend / views) * 1000 : null,
  };
}

/** Relative difference vs a benchmark. For cost metrics lower is better. */
export function versus(value: number | null, bench: number | null, lowerIsBetter = false) {
  if (value === null || bench === null || bench === 0) return null;
  const pct = ((value - bench) / bench) * 100;
  const par = Math.abs(pct) < 1;
  return { pct, par, better: !par && (lowerIsBetter ? pct < 0 : pct > 0) };
}

