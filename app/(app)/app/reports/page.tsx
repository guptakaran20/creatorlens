import { Suspense } from "react";
import Link from "next/link";
import { Table, THead, TH, TR, TD } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/app/campaigns/kit";
import { getSession } from "@/lib/session";
import { listReports } from "@/lib/services/reports";
import { fmtCompact, fmtRupees } from "@/lib/format";
import { benchmarkFrom, versus } from "@/lib/calc/benchmark";
import { Count } from "@/components/app/Count";
import { Meter } from "@/components/app/campaigns/kit";
import { Reveal } from "@/components/motion/reveal";
import { ArrowUpRight } from "lucide-react";

export const metadata = { title: "Reports" };

async function ReportsTable() {
  const s = (await getSession())!;
  const rows = await listReports(s.org.id);
  if (rows.length === 0) {
    return <EmptyState art="report" title="No reports yet" body="Every campaign has a report. Create a campaign, log its posts, and share the result with your client." action={<ButtonLink href="/app/campaigns/new">New campaign</ButtonLink>} />;
  }
  const pooled = benchmarkFrom(rows.map((r) => r.kpis));
  const sum = (k: "spend" | "views" | "engagements" | "posts") => rows.reduce((n, r) => n + r.kpis[k], 0);
  const shared = rows.filter((r) => r.shared).length;
  const strip = [
    { label: "Spend booked", value: <Count value={sum("spend")} kind="rupees" /> },
    { label: "Views", value: <Count value={sum("views")} kind="compact" /> },
    { label: "Engagements", value: <Count value={sum("engagements")} kind="compact" /> },
    { label: "Blended ER", value: pooled?.er == null ? "n/a" : <Count value={pooled.er} kind="pct2" /> },
    { label: "Blended CPE", value: pooled?.cpe == null ? "n/a" : <Count value={pooled.cpe} kind="rupees2" /> },
    { label: "Shared links", value: <span>{shared}<span className="text-zinc-400"> / {rows.length}</span></span> },
  ];
  return (
    <div className="space-y-5">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-zinc-200 bg-zinc-200 shadow-card sm:grid-cols-3 xl:grid-cols-6">
        {strip.map((x, i) => (
          <Reveal key={x.label} delay={i * 50} className="bg-white px-4 py-4">
            <dt className="label-mono">{x.label}</dt>
            <dd className="mt-2 font-mono text-xl font-medium leading-none tracking-tight tnum text-zinc-950">{x.value}</dd>
          </Reveal>
        ))}
      </dl>
      <Table className="min-w-[880px]">
        <THead className="border-b border-zinc-200 bg-zinc-50/60 text-xs font-normal normal-case text-zinc-500">
          <TR className="border-t-0"><TH>Campaign</TH><TH>Status</TH><TH className="text-right">Views</TH><TH className="text-right">Engagements</TH><TH className="text-right">CPE</TH><TH className="w-56">Spend / budget</TH><TH>Share link</TH><TH className="w-8"><span className="sr-only">Open</span></TH></TR>
        </THead>
        <tbody>{rows.map((r) => {
          const d = versus(r.kpis.cpe, pooled?.cpe ?? null, true);
          return (
            <TR key={r.id} className="group relative cursor-pointer">
              <TD className="whitespace-nowrap"><Link className="font-medium text-zinc-900 after:absolute after:inset-0 group-hover:text-lens-600" href={`/app/campaigns/${r.id}/report`}>{r.name}</Link></TD>
              <TD><StatusBadge status={r.status} /></TD>
              <TD className="text-right font-mono tnum">{r.kpis.posts ? fmtCompact(r.kpis.views) : "–"}</TD>
              <TD className="text-right font-mono tnum">{r.kpis.posts ? fmtCompact(r.kpis.engagements) : "–"}</TD>
              <TD className="whitespace-nowrap text-right font-mono tnum">
                {r.kpis.cpe === null ? "–" : fmtRupees(Math.round(r.kpis.cpe * 100) / 100)}
                {d && rows.length > 1 && <span className={"ml-1.5 text-[11px] " + (d.better ? "text-lens-600" : "text-zinc-400")} title="vs blended CPE across all campaigns">{d.par ? "±0%" : `${d.pct >= 0 ? "+" : "−"}${Math.abs(d.pct).toFixed(0)}%`}</span>}
              </TD>
              <TD>
                <div className="flex items-center gap-3">
                  <Meter value={r.kpis.spend} max={r.budget} className="h-1 flex-1" />
                  <span className="shrink-0 font-mono text-xs tnum text-zinc-600">{fmtRupees(r.kpis.spend)}</span>
                </div>
              </TD>
              <TD>
                <span className="inline-flex items-center gap-2 text-[13px] text-zinc-600">
                  <span className={"size-1.5 rounded-full " + (r.shared ? "bg-lens-500" : "bg-zinc-300")} aria-hidden />
                  {r.shared ? "Shared" : "Private"}
                </span>
              </TD>
              <TD><ArrowUpRight className="size-4 text-zinc-300 transition-[transform,color] duration-200 group-hover:-translate-y-px group-hover:translate-x-px group-hover:text-zinc-900" /></TD>
            </TR>
          );
        })}</tbody>
      </Table>
    </div>
  );
}

export default function Page() {
  return (
    <div className="space-y-6">
      <PageHeader title="Reports" description="Client-ready results for each campaign, with a share link status." />
      <Suspense fallback={<div className="space-y-2" aria-busy="true"><Skeleton className="h-10" /><Skeleton className="h-10" /><Skeleton className="h-10" /></div>}>
        <ReportsTable />
      </Suspense>
    </div>
  );
}
