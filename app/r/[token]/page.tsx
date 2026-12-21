import { notFound } from "next/navigation";
import { ReportView } from "@/components/app/campaigns/ReportView";
import { ReportHeader } from "@/components/app/campaigns/ReportHeader";
import { getPublicReport } from "@/lib/services/reports";

export const metadata = { title: "Campaign report", robots: { index: false, follow: false } };
// Token lookups are per-request; blocking keeps a rotated/disabled token a true 404 status.
export const instant = false;

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const r = await getPublicReport(token);
  if (!r) notFound();
  return (
    <main className="min-h-screen bg-zinc-50 print:bg-white">
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 print:max-w-none print:space-y-6 print:p-0">
        <div className="space-y-8 rounded-card border border-zinc-200 bg-white p-5 sm:p-8 print:space-y-6 print:rounded-none print:border-0 print:p-0">
          <ReportHeader name={r.campaign.name} goal={r.campaign.goal} start={r.campaign.start} end={r.campaign.end} orgName={r.orgName} updatedAt={r.updatedAt} />
          <ReportView report={r.report} />
        </div>
        <p className="text-xs text-zinc-500 print:hidden">Prepared with CreatorLens. This link is read-only and not indexed by search engines.</p>
      </div>
    </main>
  );
}
