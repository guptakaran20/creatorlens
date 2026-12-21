import Link from "next/link";
import { X } from "lucide-react";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, EmptyState } from "@/components/ui/misc";
import { ButtonLink } from "@/components/ui/button";
import { CompareGrowthChart } from "@/components/app/CreatorCharts";
import { fmtCompact, fmtNum } from "@/lib/format";
import { priceShort, OriginBadge, PageHeader } from "@/components/app/CreatorCards";

export const metadata = { title: "Compare" };
export const instant = false;

export default async function Page({ searchParams }: { searchParams: Promise<{ ids?: string }> }) {
  await connection();
  const { ids: raw } = await searchParams;
  const ids = [...new Set((raw ?? "").split(",").map((s) => s.trim()).filter(Boolean))].slice(0, 4);
  const found = ids.length ? await db.creator.findMany({ where: { id: { in: ids } }, include: { snapshots: { orderBy: { date: "asc" } } } }) : [];
  const creators = ids.map((i) => found.find((f) => f.id === i)).filter((c): c is NonNullable<typeof c> => !!c);

  if (creators.length === 0) {
    return (
      <div className="space-y-5">
        <PageHeader title="Compare" description="Line up 2 to 4 creators on the same metrics." />
        <EmptyState art="chart" title="Pick creators to compare" body="Select 2 to 4 creators in Discover and choose Compare." action={<ButtonLink href="/app/discover">Go to Discover</ButtonLink>} />
      </div>
    );
  }

  type C = (typeof creators)[number];
  const metrics: { label: string; get: (c: C) => number; fmt: (c: C) => string; best: "max" | "min" | null }[] = [
    { label: "Followers", get: (c) => c.followers, fmt: (c) => fmtNum(c.followers), best: "max" },
    { label: "Engagement rate", get: (c) => c.engagementRate, fmt: (c) => `${c.engagementRate.toFixed(2)}%`, best: "max" },
    { label: "Avg views", get: (c) => c.avgViews, fmt: (c) => fmtCompact(c.avgViews), best: "max" },
    { label: "Avg likes", get: (c) => c.avgLikes, fmt: (c) => fmtNum(c.avgLikes), best: "max" },
    { label: "Avg comments", get: (c) => c.avgComments, fmt: (c) => fmtNum(c.avgComments), best: "max" },
    { label: "Starting price", get: (c) => (c.priceMax === 0 ? Infinity : c.priceMin), fmt: (c) => priceShort(c), best: "min" },
    { label: "Cost per 1K views", get: (c) => (c.avgViews && c.priceMin ? (c.priceMin / c.avgViews) * 1000 : Infinity), fmt: (c) => (c.avgViews && c.priceMin ? `₹${((c.priceMin / c.avgViews) * 1000).toFixed(0)}` : "-"), best: "min" },
    { label: "12-mo growth", get: (c) => (c.snapshots[0] ? c.followers / c.snapshots[0].followers : 0), fmt: (c) => (c.snapshots[0] ? `${(((c.followers - c.snapshots[0].followers) / c.snapshots[0].followers) * 100).toFixed(1)}%` : "-"), best: "max" },
    { label: "Platform", get: () => 0, fmt: (c) => c.platform, best: null },
    { label: "City", get: () => 0, fmt: (c) => c.city || "-", best: null },
    { label: "Niches", get: () => 0, fmt: (c) => c.niches.split(",").join(", "), best: null },
  ];
  const bestOf = (m: (typeof metrics)[number]) => {
    if (!m.best || creators.length < 2) return -1;
    const vals = creators.map(m.get).filter((v) => Number.isFinite(v));
    if (!vals.length) return -1;
    if (new Set(vals).size < 2) return -1; // all equal: nothing to highlight
    return m.best === "max" ? Math.max(...vals) : Math.min(...vals);
  };
  const series = creators.map((c) => ({ id: c.id, name: c.name, data: c.snapshots.map((s) => ({ date: s.date.toISOString(), followers: s.followers, engagementRate: s.engagementRate, avgViews: s.avgViews })) }));

  return (
    <div className="space-y-5">
      <PageHeader title="Compare" description={<>Best value per row is marked with <span className="inline-block size-1.5 rounded-full bg-lens-500 align-middle" aria-hidden /> and set in bold.</>} actions={<ButtonLink variant="secondary" href="/app/discover">Add more in Discover</ButtonLink>} />
      {creators.length < 2 && <p className="rounded-control border border-dashed border-zinc-300 px-3 py-2 text-sm text-zinc-500">Only one creator selected. Add at least one more from Discover to compare.</p>}
      <div className="overflow-x-auto rounded-card border border-zinc-200 bg-white">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-zinc-200 bg-zinc-50">
              <th className="w-40 px-4 py-4" />
              {creators.map((c) => (
                <th key={c.id} className="px-4 py-4 text-left align-top">
                  <Link href={`/app/creators/${c.id}`} className="flex items-center gap-2.5"><Avatar name={c.name} src={c.avatarUrl} size={36} /><span className="min-w-0"><span className="block truncate font-semibold hover:text-lens-600">{c.name}</span><span className="block truncate text-xs font-normal text-zinc-500">@{c.handle}</span></span></Link>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <OriginBadge origin={c.dataOrigin} />
                    <Link href={creators.length > 1 ? `/app/compare?ids=${creators.filter((x) => x.id !== c.id).map((x) => x.id).join(",")}` : "/app/compare"} aria-label={`Remove ${c.name} from comparison`} className="rounded-md p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900"><X className="size-3.5" /></Link>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {metrics.map((m) => {
              const t = bestOf(m);
              const numeric = m.best !== null;
              return (
                <tr key={m.label} className="border-t border-zinc-200">
                  <th scope="row" className="px-4 py-2.5 text-left text-[13px] font-normal text-zinc-500">{m.label}</th>
                  {creators.map((c) => {
                    const isBest = m.best && Number.isFinite(m.get(c)) && m.get(c) === t;
                    return (
                      <td key={c.id} className={"px-4 py-2.5 capitalize " + (numeric ? "font-mono tnum " : "") + (isBest ? "font-semibold text-zinc-950" : "text-zinc-700")}>
                        {isBest && <span className="mr-1.5 inline-block size-1.5 rounded-full bg-lens-500 align-middle" title="Best in row" />}{m.fmt(c)}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Card><CardHeader><CardTitle>Follower growth (indexed to 100 at start)</CardTitle></CardHeader><CardBody><CompareGrowthChart series={series} /></CardBody></Card>
    </div>
  );
}
