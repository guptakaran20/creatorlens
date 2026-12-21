import Link from "next/link";
import { connection } from "next/server";
import { ArrowUpRight, ListPlus, Search, Sparkles, Upload } from "lucide-react";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { fmtCompact, fmtRupees } from "@/lib/format";
import { CreatorIdentity, NicheCell, PageHeader } from "@/components/app/CreatorCards";
import { Count } from "@/components/app/Count";
import { Reveal } from "@/components/motion/reveal";
import { Sparkline } from "@/components/app/Sparkline";
import { Meter, StageBar, StageLegend } from "@/components/app/campaigns/kit";

export const metadata = { title: "Home" };
export const instant = false;

const DONE = new Set(["confirmed", "live", "completed"]);
const IST = "Asia/Kolkata";

function Panel({ title, href, hrefLabel = "View all", children }: { title: string; href?: string; hrefLabel?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-card border border-zinc-200 bg-white shadow-card">
      <header className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
        <h2 className="text-sm font-semibold">{title}</h2>
        {href && <Link href={href} className="group inline-flex items-center gap-0.5 text-xs text-zinc-500 transition-colors hover:text-zinc-900">{hrefLabel}<ArrowUpRight className="size-3 transition-transform duration-200 group-hover:-translate-y-px group-hover:translate-x-px" /></Link>}
      </header>
      {children}
    </section>
  );
}

export default async function Page() {
  await connection();
  const s = await getSession();
  const orgId = s?.org.id ?? "";
  const startOfDay = new Date(); startOfDay.setHours(0, 0, 0, 0);
  const [creators, activeCount, inCampaigns, listCount, aiToday, campaigns, lists, recent, growth] = await Promise.all([
    db.creator.count(),
    db.campaign.count({ where: { orgId, status: "active" } }),
    db.campaignCreator.count({ where: { campaign: { orgId } } }),
    db.list.count({ where: { orgId } }),
    db.aiCache.count({ where: { orgId, createdAt: { gte: startOfDay } } }),
    db.campaign.findMany({ where: { orgId }, orderBy: [{ status: "asc" }, { createdAt: "desc" }], take: 4, include: { creators: { select: { status: true, fee: true } } } }),
    db.list.findMany({ where: { orgId }, orderBy: { createdAt: "desc" }, take: 5, include: { _count: { select: { items: true } } } }),
    db.creator.findMany({ orderBy: [{ createdAt: "desc" }, { engagementRate: "desc" }], take: 6 }),
    db.creatorMetricSnapshot.groupBy({ by: ["date"], _sum: { followers: true }, orderBy: { date: "asc" } }),
  ]);
  const now = new Date();
  const hour = Number(now.toLocaleString("en-GB", { hour: "numeric", hour12: false, timeZone: IST }));
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const dateLabel = now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: IST });
  const first = s?.user.name.split(" ")[0];
  const series = growth.map((g) => g._sum.followers ?? 0);
  const delta = series.length > 1 && series[0] ? ((series[series.length - 1] - series[0]) / series[0]) * 100 : null;
  const stats = [
    { label: "Creators indexed", value: creators },
    { label: "Active campaigns", value: activeCount },
    { label: "Creators in campaigns", value: inCampaigns },
    { label: "Lists", value: listCount },
    { label: "AI calls today", value: aiToday },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        titleSlot={<><p className="label-mono mb-1.5 uppercase tracking-wider">{dateLabel}</p><h1 className="text-2xl font-semibold tracking-tight text-zinc-950 sm:text-[1.75rem]">{first ? `${greet}, ${first}` : "Home"}</h1></>}
        description={`Campaigns, shortlists and new creators in ${s?.org.name ?? "your workspace"}.`}
        actions={<><ButtonLink href="/app/ai" variant="secondary"><Sparkles className="size-4" />AI search</ButtonLink><ButtonLink href="/app/discover"><Search className="size-4" />Find creators</ButtonLink></>}
      />

      <dl className="grid grid-cols-2 divide-zinc-200 overflow-hidden rounded-card border border-zinc-200 bg-white shadow-card sm:grid-cols-3 lg:grid-cols-5 lg:divide-x [&>div]:border-b [&>div]:border-zinc-200 lg:[&>div]:border-b-0">
        {stats.map((x, i) => (
          <Reveal key={x.label} delay={i * 50} className="group px-4 py-4 transition-colors hover:bg-zinc-50">
            <dt className="label-mono">{x.label}</dt>
            <dd className="mt-2 font-mono text-[1.75rem] font-medium leading-none tracking-tight tnum"><Count value={x.value} duration={900} /></dd>
          </Reveal>
        ))}
      </dl>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          <Panel title="Campaigns in flight" href="/app/campaigns">
            {campaigns.length === 0 ? (
              <div className="px-4 py-8 text-center"><p className="text-sm text-zinc-500">No campaigns yet.</p><ButtonLink href="/app/campaigns/new" variant="secondary" size="sm" className="mt-3">New campaign</ButtonLink></div>
            ) : (
              <ul className="divide-y divide-zinc-200">
                {campaigns.map((c, i) => {
                  const total = c.creators.length;
                  const done = c.creators.filter((x) => DONE.has(x.status)).length;
                  const counts: Record<string, number> = {};
                  let committed = 0;
                  for (const x of c.creators) { counts[x.status] = (counts[x.status] ?? 0) + 1; if (DONE.has(x.status)) committed += x.fee; }
                  return (
                    <Reveal as="li" key={c.id} delay={i * 70}>
                      <Link href={`/app/campaigns/${c.id}`} className="group block px-4 py-4 transition-colors hover:bg-zinc-50">
                        <div className="flex items-center justify-between gap-3">
                          <span className="flex min-w-0 items-center gap-1.5"><span className="truncate text-sm font-medium transition-colors group-hover:text-lens-600">{c.name}</span><ArrowUpRight className="size-3.5 shrink-0 -translate-x-1 text-lens-600 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100" /></span>
                          <StatusBadge status={c.status} />
                        </div>
                        <StageBar counts={counts} className="mt-3" />
                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono text-xs tnum text-zinc-500">
                          <span><span className="text-zinc-900">{done}</span>/{total} confirmed+</span>
                          <span><span className="text-zinc-900">{fmtRupees(committed)}</span> / {fmtRupees(c.budget)}</span>
                        </div>
                        <Meter value={committed} max={c.budget} className="mt-1.5 h-1" />
                      </Link>
                    </Reveal>
                  );
                })}
              </ul>
            )}
            {campaigns.length > 0 && <div className="border-t border-zinc-200 px-4 py-2.5"><StageLegend /></div>}
          </Panel>

          <Panel title="Recently added creators" href="/app/discover?sort=recent" hrefLabel="Browse">
            <ul className="divide-y divide-zinc-200">
              {recent.map((c, i) => (
                <Reveal as="li" key={c.id} delay={i * 50} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-2.5 transition-colors hover:bg-zinc-50 sm:grid-cols-[minmax(0,1fr)_7rem_5rem_4.5rem]">
                  <CreatorIdentity c={c} href={`/app/creators/${c.id}`} />
                  <span className="hidden sm:block"><NicheCell niches={c.niches} /></span>
                  <span className="text-right font-mono text-sm tnum">{fmtCompact(c.followers)}</span>
                  <span className="hidden text-right font-mono text-sm tnum text-zinc-600 sm:block">{c.engagementRate.toFixed(1)}%</span>
                </Reveal>
              ))}
            </ul>
          </Panel>
        </div>

        <div className="space-y-5">
          {series.length > 1 && (
            <Panel title="Indexed audience">
              <div className="px-4 pb-4 pt-3.5">
                <p className="label-mono">Total followers, last 12 months</p>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-mono text-2xl font-medium tracking-tight tnum"><Count value={series[series.length - 1]} kind="compact" /></span>
                  {delta !== null && <span className={`font-mono text-xs tnum ${delta >= 0 ? "text-lens-600" : "text-danger"}`}>{delta >= 0 ? "+" : ""}{delta.toFixed(1)}%</span>}
                </div>
                <Sparkline values={series} label="Total followers across indexed creators over 12 months" className="mt-3 h-[72px] w-full" />
              </div>
            </Panel>
          )}
          <Panel title="Quick actions">
            <div className="grid divide-y divide-zinc-200">
              {[
                { href: "/app/campaigns/new", label: "Start a campaign", icon: ArrowUpRight },
                { href: "/app/lists", label: "Build a shortlist", icon: ListPlus },
                { href: "/app/import", label: "Import creators", icon: Upload },
              ].map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} className="group flex items-center justify-between px-4 py-3 text-sm transition-colors hover:bg-zinc-50">{label}<Icon className="size-4 text-zinc-400 transition-[transform,color] duration-200 group-hover:translate-x-0.5 group-hover:text-lens-600" /></Link>
              ))}
            </div>
          </Panel>
          <Panel title="Recent lists" href="/app/lists">
            {lists.length === 0 ? <p className="px-4 py-6 text-sm text-zinc-500">No lists yet. Add creators from Discover.</p> : (
              <ul className="divide-y divide-zinc-200">
                {lists.map((l, i) => (
                  <Reveal as="li" key={l.id} delay={i * 50}><Link href={`/app/lists/${l.id}`} className="flex items-center justify-between gap-3 px-4 py-2.5 transition-colors hover:bg-zinc-50"><span className="truncate text-sm">{l.name}</span><span className="shrink-0 font-mono text-xs tnum text-zinc-500">{l._count.items}</span></Link></Reveal>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
