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

export const metadata = { title: "Reports" };

async function ReportsTable() {
  const s = (await getSession())!;
  const rows = await listReports(s.org.id);
  if (rows.length === 0) {
    return <EmptyState art="report" title="No reports yet" body="Every campaign has a report. Create a campaign, log its posts, and share the result with your client." action={<ButtonLink href="/app/campaigns/new">New campaign</ButtonLink>} />;
  }
  return (
    <Table>
      <THead className="border-b border-zinc-200 bg-zinc-50/60 text-xs font-normal normal-case text-zinc-500">
        <TR className="border-t-0"><TH>Campaign</TH><TH>Status</TH><TH className="text-right">Views</TH><TH className="text-right">Engagements</TH><TH className="text-right">Spend</TH><TH>Share link</TH></TR>
      </THead>
      <tbody>{rows.map((r) => (
        <TR key={r.id}>
          <TD><Link className="font-medium text-zinc-900 underline decoration-zinc-300 underline-offset-2 hover:decoration-zinc-900" href={`/app/campaigns/${r.id}/report`}>{r.name}</Link></TD>
          <TD><StatusBadge status={r.status} /></TD>
          <TD className="text-right font-mono tnum">{r.kpis.posts ? fmtCompact(r.kpis.views) : "–"}</TD>
          <TD className="text-right font-mono tnum">{r.kpis.posts ? fmtCompact(r.kpis.engagements) : "–"}</TD>
          <TD className="text-right font-mono tnum">{fmtRupees(r.kpis.spend)}</TD>
          <TD>
            <span className="inline-flex items-center gap-2 text-[13px] text-zinc-600">
              <span className={"size-1.5 rounded-full " + (r.shared ? "bg-lens-500" : "bg-zinc-300")} aria-hidden />
              {r.shared ? "Shared" : "Private"}
            </span>
          </TD>
        </TR>
      ))}</tbody>
    </Table>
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
