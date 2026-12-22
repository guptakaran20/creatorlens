import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StatusBadge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/misc";
import { ReachForecast } from "@/components/app/campaigns/ReachForecast";
import { Workspace } from "@/components/app/campaigns/Workspace";
import { BOOKED_STAGES, Meter, PageHeader, dateRange } from "@/components/app/campaigns/kit";
import { Count } from "@/components/app/Count";
import { getSession } from "@/lib/session";
import { getCampaign } from "@/lib/services/campaigns";
import { buildCampaignReport, getWorkspaceBenchmark } from "@/lib/services/reports";
import { fmtRupees } from "@/lib/format";

export const metadata = { title: "Campaign" };

async function Content({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = (await getSession())!;
  const [c, built, benchmark] = await Promise.all([getCampaign(s.org.id, id), buildCampaignReport(s.org.id, id), getWorkspaceBenchmark(s.org.id, id)]);
  if (!c || !built) notFound();
  const campaign = JSON.parse(JSON.stringify(c));
  const committed = c.creators.filter((x) => BOOKED_STAGES.includes(x.status)).reduce((n, x) => n + x.fee, 0);
  const left = c.budget - committed;
  return (
    <div className="space-y-6">
      <PageHeader
        back={<Link href="/app/campaigns" className="hover:text-zinc-900">Campaigns</Link>}
        title={c.name}
        description={`${c.goal[0].toUpperCase()}${c.goal.slice(1)} · ${dateRange(c.start, c.end)}`}
        actions={<StatusBadge status={c.status} />}
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="flex flex-col rounded-card border border-zinc-200 bg-card shadow-card">
        <div className="flex items-center justify-between gap-3 border-b border-zinc-200 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-zinc-900">Budget</h2>
          <span className="label-mono">booked fees</span>
        </div>
        <div className="flex flex-1 flex-col justify-center px-5 py-4">
          <p className="font-mono text-[1.375rem] tracking-tight tnum text-zinc-900"><Count value={committed} kind="rupees" /> <span className="text-base text-zinc-400">/ {fmtRupees(c.budget)}</span></p>
          <Meter value={committed} max={c.budget} className="mt-3" />
          <p className={`mt-2 font-mono text-xs tnum ${left >= 0 ? "text-zinc-500" : "text-lens-600"}`}>{left >= 0 ? `${fmtRupees(left)} unallocated` : `${fmtRupees(-left)} over budget`}</p>
        </div>
      </div>
        <ReachForecast creators={campaign.creators} />
      </div>
      <Workspace campaign={campaign} report={built.report} benchmark={benchmark} />
    </div>
  );
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="space-y-4" aria-busy="true"><Skeleton className="h-8 w-64" /><Skeleton className="h-4 w-96 max-w-full" /><Skeleton className="h-80" /></div>}>
      <Content params={params} />
    </Suspense>
  );
}
