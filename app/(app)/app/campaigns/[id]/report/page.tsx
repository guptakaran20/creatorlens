import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReportView } from "@/components/app/campaigns/ReportView";
import { ReportHeader } from "@/components/app/campaigns/ReportHeader";
import { ShareLinkDialog } from "@/components/app/campaigns/ShareLinkDialog";
import { PrintButton } from "@/components/app/campaigns/PrintButton";
import { Skeleton } from "@/components/ui/misc";
import { getSession } from "@/lib/session";
import { buildCampaignReport, getShareState, getWorkspaceBenchmark } from "@/lib/services/reports";

export const metadata = { title: "Campaign report" };

async function Content({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = (await getSession())!;
  const [built, share, benchmark] = await Promise.all([buildCampaignReport(s.org.id, id), getShareState(s.org.id, id), getWorkspaceBenchmark(s.org.id, id)]);
  if (!built || !share) notFound();
  const c = built.campaign;
  return (
    <div className="mx-auto max-w-5xl space-y-6 print:max-w-none">
      {/* Hide the app chrome when printing; the shell lives in a layout we do not own. */}
      <style>{"@media print{aside,header.sticky{display:none!important}body{background:#fff!important}}"}</style>
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={`/app/campaigns/${id}`} className="text-[13px] text-zinc-500 hover:text-zinc-900">← {c.name}</Link>
        <div className="flex items-center gap-2"><PrintButton /><ShareLinkDialog campaignId={id} initialToken={share.token} initialPublic={share.isPublic} /></div>
      </div>
      <div className="space-y-8 rounded-card border border-zinc-200 bg-card p-5 sm:p-8 print:space-y-6 print:rounded-none print:border-0 print:p-0">
        <ReportHeader name={c.name} goal={c.goal} start={c.start} end={c.end} />
        <ReportView report={built.report} benchmark={benchmark} />
      </div>
    </div>
  );
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="space-y-4" aria-busy="true"><Skeleton className="h-8 w-64" /><Skeleton className="h-96" /></div>}>
      <Content params={params} />
    </Suspense>
  );
}
