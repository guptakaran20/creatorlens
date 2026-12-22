import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, ExternalLink, GitCompare, MapPin } from "lucide-react";
import { getCreator, parseAudience, similarCreators } from "@/lib/services/creators";
import { listsForOrg } from "@/lib/services/lists";
import { getSession } from "@/lib/session";
import { fmtCompact, fmtNum } from "@/lib/format";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, DataSourceNote } from "@/components/ui/misc";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { AddToListButton } from "@/components/app/AddToList";
import { AgeBars, CityBars, EngagementBars, GenderDonut, GrowthChart } from "@/components/app/CreatorCharts";
import { ContactCard } from "@/components/app/ContactCard";
import FitScorePanel from "@/components/app/FitScorePanel";
import { Count } from "@/components/app/Count";
import { FadeIn } from "@/components/motion/grow";
import { OriginBadge, PlatformTag, nicheList, priceShort } from "@/components/app/CreatorCards";

export const instant = false;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const c = await getCreator((await params).id);
  return { title: c?.name ?? "Creator" };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const c = await getCreator(id);
  if (!c) notFound();
  const session = await getSession();
  const [similar, lists] = await Promise.all([similarCreators(id, 6), session ? listsForOrg(session.org.id) : Promise.resolve([])]);
  const aud = parseAudience(c.audience);
  const snaps = c.snapshots.map((s) => ({ date: s.date.toISOString(), followers: s.followers, engagementRate: s.engagementRate, avgViews: s.avgViews }));
  const first = snaps[0]?.followers;
  const growth = first ? ((c.followers - first) / first) * 100 : undefined;

  const stats: { label: string; value: React.ReactNode; sub?: string; up?: boolean }[] = [
    { label: "Followers", value: <Count value={c.followers} kind="compact" />, sub: growth !== undefined ? `${growth >= 0 ? "+" : ""}${growth.toFixed(1)}% in 12 mo` : undefined, up: (growth ?? 0) >= 0 },
    { label: "Engagement rate", value: <Count value={c.engagementRate} kind="pct2" /> },
    { label: "Avg views", value: <Count value={c.avgViews} kind="compact" /> },
    { label: "Avg comments", value: <Count value={c.avgComments} /> },
    { label: "Rate", value: priceShort(c), sub: c.priceMax === 0 ? "No price on file" : `₹${fmtNum(c.priceMin)} – ₹${fmtNum(c.priceMax)}` },
  ];

  return (
    <div className="space-y-6">
      <Link href="/app/discover" className="group inline-flex items-center gap-1 text-sm text-zinc-500 transition-colors hover:text-zinc-900"><ArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5" />Discover</Link>

      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="flex min-w-0 flex-1 items-start gap-4">
          <Avatar name={c.name} src={c.avatarUrl} size={88} className="shadow-[0_0_0_4px_var(--color-white),0_0_0_5px_var(--color-zinc-200)]" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h1 className="font-display text-[2rem] font-extrabold sm:text-[2.6rem]">{c.name}</h1><OriginBadge origin={c.dataOrigin} />
            </div>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-500">
              <span className="inline-flex items-center gap-1.5 text-zinc-700"><PlatformTag platform={c.platform} label />@{c.handle}</span>
              {c.city && <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" />{c.city}</span>}
              {c.language && <span>{c.language}</span>}
            </p>
            <p className="mt-2.5 flex flex-wrap gap-x-2 gap-y-1 font-mono text-xs text-zinc-600">
              {nicheList(c.niches).map((n) => <span key={n} className="rounded-[4px] border border-zinc-200 px-1.5 py-0.5 capitalize">{n}</span>)}
            </p>
            {c.bio && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-700">{c.bio}</p>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <AddToListButton creatorIds={[c.id]} lists={lists.map((l) => ({ id: l.id, name: l.name }))} size="md" />
          <ButtonLink variant="secondary" href={`/app/compare?ids=${c.id}`}><GitCompare className="size-4" />Compare</ButtonLink>
          <ButtonLink variant="ghost" href={`/creators/${c.handle}`}>Public page<ExternalLink className="size-3.5" /></ButtonLink>
        </div>
      </header>

      <dl className="grid grid-cols-2 overflow-hidden rounded-card border border-zinc-200 bg-card shadow-card sm:grid-cols-3 lg:grid-cols-5 [&>div]:border-b [&>div]:border-zinc-200 lg:[&>div]:border-b-0 lg:[&>div+div]:border-l">
        {stats.map((x) => (
          <div key={x.label} className="min-w-0 px-4 py-3.5">
            <dt className="label-mono">{x.label}</dt>
            <dd className="mt-1.5 truncate font-mono text-xl font-medium leading-none tnum">{x.value}</dd>
            <p className={"mt-1.5 min-h-4 font-mono text-[11px] tnum " + (x.up === false ? "text-danger" : x.up ? "text-lens-600" : "text-zinc-500")}>{x.sub}</p>
          </div>
        ))}
      </dl>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card><CardHeader><CardTitle>Follower growth</CardTitle><span className="label-mono">Last 12 months</span></CardHeader><CardBody><FadeIn><GrowthChart data={snaps} /></FadeIn></CardBody></Card>
          <Card><CardHeader><CardTitle>Engagement rate by month</CardTitle></CardHeader><CardBody><FadeIn><EngagementBars data={snaps} /></FadeIn></CardBody></Card>
          <Card>
            <CardHeader><CardTitle>Audience</CardTitle>{aud && <Badge tone={aud.isEstimated ? "warning" : "success"}>{aud.isEstimated ? "Estimated" : "Verified"}</Badge>}</CardHeader>
            <CardBody>
              {aud ? (
                <div className="grid gap-8 md:grid-cols-3">
                  <div><p className="label-mono mb-3">Gender</p><GenderDonut gender={aud.gender} /></div>
                  <div><p className="label-mono mb-3">Age</p><AgeBars bands={aud.ageBands} /></div>
                  <div><p className="label-mono mb-3">Top cities</p><CityBars cities={aud.topCities} /></div>
                </div>
              ) : <p className="text-sm text-zinc-500">No audience data available for this creator.</p>}
              <p className="mt-5 border-t border-zinc-100 pt-3 text-xs text-zinc-500">Audience splits are modelled estimates, not platform-verified measurements.</p>
            </CardBody>
          </Card>
        </div>
        <div className="space-y-6">
          <FitScorePanel creatorId={c.id} />
          <ContactCard email={c.contactEmail} sourceUrl={c.contactSourceUrl} website={c.website} socials={c.socials} />
          <DataSourceNote origin={c.dataOrigin} />
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-base font-semibold">Similar creators</h2>
        {similar.length === 0 ? <p className="text-sm text-zinc-500">No close matches found.</p> : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((s) => (
              <li key={s.id}>
                <Link href={`/app/creators/${s.id}`} className="lift group flex h-full items-center gap-3 rounded-card border border-zinc-200 bg-card p-3.5">
                  <Avatar name={s.name} src={s.avatarUrl} size={36} />
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium transition-colors group-hover:text-lens-600">{s.name}</p><p className="truncate text-xs capitalize text-zinc-500">{nicheList(s.niches)[0]}{s.city ? ` · ${s.city}` : ""}</p></div>
                  <div className="text-right font-mono text-xs tnum"><p className="text-sm">{fmtCompact(s.followers)}</p><p className="text-zinc-500">{s.engagementRate.toFixed(1)}% ER</p></div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
