import { Count, type CountKind } from "@/components/app/Count";
import { Grow } from "@/components/motion/grow";
import { EmptyState } from "@/components/ui/misc";
import { Table, THead, TH, TR, TD } from "@/components/ui/table";
import { fmtCompact, fmtNum, fmtRupees } from "@/lib/format";
import type { ReportData } from "@/lib/services/reports";
import { PlatformChart } from "./PlatformChart";
import { SectionTitle } from "./kit";

const pct = (v: number | null) => (v === null ? "n/a" : `${v.toFixed(2)}%`);
const money = (v: number | null) => (v === null ? "n/a" : fmtRupees(Math.round(v * 100) / 100));

const DEFS = {
  reach: "Unique accounts that saw the posts, summed across posts.",
  views: "Total views or impressions across all posts.",
  engagements: "Likes + comments + shares.",
  er: "Engagement rate: engagements ÷ views (falls back to reach when views are missing).",
  cpe: "Cost per engagement: spend ÷ engagements.",
  cpm: "Cost per thousand views: spend ÷ views × 1,000.",
  spend: "Fees of creators who are confirmed, live or completed.",
};

function Kpi({ label, value, def, sub }: { label: string; value: React.ReactNode; def: string; sub?: string }) {
  return (
    <div className="bg-white px-4 py-3.5 print:px-2" title={def}>
      <dt className="text-[13px] text-zinc-500 decoration-zinc-300 decoration-dotted underline-offset-4 hover:underline">{label}</dt>
      <dd className="mt-1.5 font-mono text-xl font-medium leading-none tracking-tight tnum text-zinc-950">{value}</dd>
      {sub && <p className="mt-1.5 font-mono text-[11px] tnum text-zinc-500">{sub}</p>}
    </div>
  );
}

const cu = (v: number | null, kind: CountKind): React.ReactNode => (v === null ? "n/a" : <Count value={v} kind={kind} />);

export function ReportView({ report }: { report: ReportData }) {
  const k = report.kpis;
  const maxEng = Math.max(1, ...report.topPerformers.map((c) => c.engagements));
  return (
    <div className="space-y-8 print:space-y-6">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-zinc-200 bg-zinc-200 sm:grid-cols-4 print:grid-cols-4 [&>div]:min-w-0">
        <Kpi label="Reach" value={cu(k.reach, "compact")} def={DEFS.reach} />
        <Kpi label="Views" value={cu(k.views, "compact")} def={DEFS.views} />
        <Kpi label="Engagements" value={cu(k.engagements, "compact")} def={DEFS.engagements} sub={`${fmtNum(k.likes)} L · ${fmtNum(k.comments)} C · ${fmtNum(k.shares)} S`} />
        <Kpi label="Engagement rate" value={cu(k.er, "pct2")} def={DEFS.er} />
        <Kpi label="Cost / engagement" value={cu(k.cpe, "rupees2")} def={DEFS.cpe} />
        <Kpi label="CPM" value={cu(k.cpm, "rupees2")} def={DEFS.cpm} />
        <Kpi label="Spend" value={cu(k.spend, "rupees")} def={DEFS.spend} />
        <Kpi label="Posts" value={cu(k.posts, "num")} def="Number of posts logged for this campaign." />
      </dl>

      {k.posts === 0 ? (
        <EmptyState art="report" title="No post data yet" body="Log posts or import a CSV on the Posts tab. Results appear here as soon as there is data." />
      ) : (
        <>
          <div className="grid gap-8 lg:grid-cols-2 print:grid-cols-2 print:break-inside-avoid">
            <section>
              <SectionTitle hint="by engagements">Top performers</SectionTitle>
              <ol className="divide-y divide-zinc-200 border-y border-zinc-200">
                {report.topPerformers.map((c, i) => (
                  <li key={c.campaignCreatorId} className="flex items-center gap-3 py-2.5">
                    <span className="w-4 font-mono text-xs tnum text-zinc-400">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-zinc-900">{c.name} <span className="font-normal text-zinc-500">@{c.handle}</span></p>
                      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-zinc-100"><Grow delay={i * 80} className={i === 0 ? "h-full rounded-full bg-lens-500" : "h-full rounded-full bg-zinc-950"} style={{ width: `${(c.engagements / maxEng) * 100}%` }} /></div>
                    </div>
                    <span className="font-mono text-[13px] tnum text-zinc-900">{fmtCompact(c.engagements)}</span>
                  </li>
                ))}
              </ol>
            </section>
            <section>
              <SectionTitle>By platform</SectionTitle>
              <PlatformChart data={report.byPlatform} />
            </section>
          </div>

          <section className="print:break-inside-avoid">
            <SectionTitle>Per creator</SectionTitle>
            <Table>
              <THead className="border-b border-zinc-200 bg-zinc-50/60 text-xs font-normal normal-case text-zinc-500">
                <TR className="border-t-0"><TH>Creator</TH><TH className="text-right">Fee</TH><TH className="text-right">Views</TH><TH className="text-right">Engagements</TH><TH className="text-right">ER</TH><TH className="text-right">CPE</TH><TH className="text-right">CPM</TH></TR>
              </THead>
              <tbody>{report.perCreator.map((c) => (
                <TR key={c.campaignCreatorId}>
                  <TD className="whitespace-nowrap"><span className="font-medium">{c.name}</span> <span className="text-zinc-500">@{c.handle}</span></TD>
                  {[fmtRupees(c.spend), fmtNum(c.views), fmtNum(c.engagements), pct(c.er), money(c.cpe), money(c.cpm)].map((v, i) => <TD key={i} className="text-right font-mono tnum">{v}</TD>)}
                </TR>
              ))}</tbody>
            </Table>
          </section>
        </>
      )}

      <footer className="border-t border-zinc-200 pt-4 text-xs leading-relaxed text-zinc-500">
        <p className="label-mono mb-1.5">Definitions</p>
        <ul className="grid gap-x-8 gap-y-0.5 sm:grid-cols-2">
          <li><span className="font-medium text-zinc-700">Engagements.</span> {DEFS.engagements}</li>
          <li><span className="font-medium text-zinc-700">ER.</span> {DEFS.er}</li>
          <li><span className="font-medium text-zinc-700">CPE.</span> {DEFS.cpe}</li>
          <li><span className="font-medium text-zinc-700">CPM.</span> {DEFS.cpm}</li>
          <li><span className="font-medium text-zinc-700">Spend.</span> {DEFS.spend}</li>
          <li>Ratios show n/a when the denominator is zero.</li>
        </ul>
      </footer>
    </div>
  );
}
