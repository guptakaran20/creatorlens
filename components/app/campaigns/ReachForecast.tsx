import { forecastCampaign } from "@/lib/calc/reach";
import { formatINR } from "@/lib/calc/format";
import { Count } from "@/components/app/Count";
import type { CcDTO } from "./types";

/**
 * Projected reach for a campaign's roster. Server-safe (no hooks).
 * Declined creators are excluded. Each creator is assumed to deliver one
 * primary post (Reel for Instagram, long-form for YouTube); if the creator
 * already has posts with views, their average views is the primary signal.
 */
export function ReachForecast({ creators, className }: { creators: CcDTO[]; className?: string }) {
  const active = creators.filter((c) => c.status !== "declined");
  const f = forecastCampaign(
    active.map((c) => {
      const withViews = c.posts.filter((p) => p.views > 0);
      const avgViews = withViews.length ? withViews.reduce((a, p) => a + p.views, 0) / withViews.length : undefined;
      return { platform: c.creator.platform, followers: c.creator.followers, avgViews, fee: c.fee };
    }),
  );
  const range = (r: { low: number; high: number }) => <><Count value={r.low} kind="calcCompact" /><span className="text-zinc-400">–</span><Count value={r.high} kind="calcCompact" /></>;
  return (
    <section aria-label="Projected reach" className={`rounded-card border border-zinc-200 bg-card shadow-card ${className ?? ""}`}>
      <div className="flex items-baseline justify-between gap-3 border-b border-zinc-200 px-5 py-3.5">
        <h3 className="text-sm font-semibold text-zinc-900">Projected reach</h3>
        <span className="label-mono">{f.creators} creator{f.creators === 1 ? "" : "s"}, one post each</span>
      </div>
      {f.creators === 0 ? (
        <p className="px-5 py-6 text-sm text-zinc-500">Add creators to see a forecast.</p>
      ) : (
        <div className="grid gap-px bg-zinc-200 sm:grid-cols-3">
          <div className="bg-white p-5"><p className="label-mono">Unique reach</p><p className="mt-2 whitespace-nowrap font-mono text-lg font-medium tracking-tight tnum xl:text-xl text-lens-600">{range(f.reach)}</p></div>
          <div className="bg-white p-5"><p className="label-mono">Impressions</p><p className="mt-2 whitespace-nowrap font-mono text-lg font-medium tracking-tight tnum xl:text-xl text-zinc-900">{range(f.impressions)}</p></div>
          <div className="bg-white p-5"><p className="label-mono">Blended CPM</p><p className="mt-2 whitespace-nowrap font-mono text-lg font-medium tracking-tight tnum xl:text-xl text-zinc-900">{f.cpm ? <><Count value={f.cpm.low} kind="calcInr" /><span className="text-zinc-400">–</span><Count value={f.cpm.high} kind="calcInr" /></> : "Add fees"}</p></div>
        </div>
      )}
      <p className="border-t border-zinc-200 px-5 py-3 text-xs text-zinc-500">Planning estimate from tier benchmarks{f.fee > 0 ? `, on ${formatINR(f.fee)} in fees` : ""}. Not platform data.</p>
    </section>
  );
}
