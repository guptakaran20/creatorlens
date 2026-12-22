import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { Reveal } from "@/components/motion/reveal";
import { getSession } from "@/lib/session";
import { db } from "@/lib/db";
import { fmtRupees } from "@/lib/format";
import { BOOKED_STAGES, Meter, PageHeader, StageBar, StageLegend, dateRange } from "@/components/app/campaigns/kit";

export const metadata = { title: "Campaigns" };

async function Ledger() {
  const s = (await getSession())!;
  const items = await db.campaign.findMany({
    where: { orgId: s.org.id },
    orderBy: { createdAt: "desc" },
    include: { creators: { select: { status: true, fee: true } } },
  });

  if (items.length === 0) {
    return (
      <EmptyState
        art="campaign"
        title="No campaigns yet"
        body="A campaign holds your shortlist, outreach drafts, posts and the client report. Start with a name and a budget; you can add creators after."
        action={<ButtonLink href="/app/campaigns/new"><Plus className="size-4" />New campaign</ButtonLink>}
      />
    );
  }

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-card border border-zinc-200 bg-card">
        <div className="hidden grid-cols-[minmax(0,2.2fr)_minmax(0,1.6fr)_minmax(0,1.4fr)_minmax(0,1.2fr)] gap-6 border-b border-zinc-200 bg-zinc-50/60 px-5 py-2.5 text-xs text-zinc-500 md:grid">
          <span>Campaign</span><span>Pipeline</span><span>Committed / budget</span><span>Dates</span>
        </div>
        <ul className="divide-y divide-zinc-200">
          {items.map((c, ci) => {
            const counts: Record<string, number> = {};
            let committed = 0;
            for (const cc of c.creators) {
              counts[cc.status] = (counts[cc.status] ?? 0) + 1;
              if (BOOKED_STAGES.includes(cc.status)) committed += cc.fee;
            }
            return (
              <Reveal as="li" key={c.id} delay={ci * 50}>
                <Link href={`/app/campaigns/${c.id}`} className="group grid gap-x-6 gap-y-3 px-5 py-4 transition-colors hover:bg-zinc-50 md:grid-cols-[minmax(0,2.2fr)_minmax(0,1.6fr)_minmax(0,1.4fr)_minmax(0,1.2fr)] md:items-center">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="truncate font-display text-base font-bold text-zinc-900 transition-colors group-hover:text-lens-600">{c.name}</h2>
                      <StatusBadge status={c.status} />
                    </div>
                    <p className="mt-0.5 truncate text-[13px] text-zinc-500">
                      <span className="capitalize">{c.goal}</span>
                      {c.brief ? ` · ${c.brief}` : " · No brief yet"}
                    </p>
                  </div>
                  <div>
                    <StageBar counts={counts} />
                    <p className="mt-1.5 font-mono text-xs tnum text-zinc-500">{c.creators.length} creator{c.creators.length === 1 ? "" : "s"}</p>
                  </div>
                  <div>
                    <p className="font-mono text-[13px] tnum text-zinc-900">
                      {fmtRupees(committed)} <span className="text-zinc-400">/ {fmtRupees(c.budget)}</span>
                    </p>
                    <Meter value={committed} max={c.budget} className="mt-1.5" />
                  </div>
                  <p className="font-mono text-xs tnum text-zinc-500">{dateRange(c.start, c.end)}</p>
                </Link>
              </Reveal>
            );
          })}
        </ul>
      </div>
      <StageLegend />
    </div>
  );
}

function LedgerSkeleton() {
  return (
    <div className="space-y-px overflow-hidden rounded-card border border-zinc-200 bg-card" aria-busy="true" aria-label="Loading campaigns">
      {Array.from({ length: 4 }, (_, i) => <div key={i} className="px-5 py-4"><Skeleton className="h-4 w-48" /><Skeleton className="mt-2 h-3 w-72 max-w-full" /></div>)}
    </div>
  );
}

export default function Page() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Campaigns"
        description="Each campaign tracks its creator pipeline, booked fees against budget, and results."
        actions={<ButtonLink href="/app/campaigns/new"><Plus className="size-4" />New campaign</ButtonLink>}
      />
      <Suspense fallback={<LedgerSkeleton />}><Ledger /></Suspense>
    </div>
  );
}
