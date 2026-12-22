import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, ArrowUpRight, ListPlus, Megaphone, Sparkles, Upload } from "lucide-react";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Avatar, PlatformIcon } from "@/components/ui/misc";
import { fmtCompact, fmtRupees } from "@/lib/format";
import { Count } from "@/components/app/Count";
import { Reveal } from "@/components/motion/reveal";
import { Sparkline } from "@/components/app/Sparkline";
import { Meter } from "@/components/app/campaigns/kit";

export const metadata = { title: "Home" };
export const instant = false;

const BOOKED = new Set(["confirmed", "live", "completed"]);
const IST = "Asia/Kolkata";
const DAY = 86_400_000;

// Poster covers: accent, light, glass.
const POSTER_TONES = [
  { background: "var(--color-lens-500)", color: "var(--color-white)" },
  { background: "var(--color-lens-100)", color: "var(--color-lens-700)" },
  { background: "var(--color-zinc-100)", color: "var(--color-lens-500)" },
];

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");

/** "12 min ago", "Yesterday", or a short date. */
function ago(d: Date, now: Date) {
  const ms = now.getTime() - d.getTime();
  if (ms < 0) return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: IST });
  const m = Math.round(ms / 60_000);
  if (m < 60) return `${Math.max(m, 1)} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const days = Math.floor(ms / DAY);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: IST });
}

function ProgressRing({ done, total, accent }: { done: number; total: number; accent: boolean }) {
  const r = 34, c = 2 * Math.PI * r, pct = total ? done / total : 0;
  return (
    <svg width="84" height="84" viewBox="0 0 84 84" role="img" aria-label={`${done} of ${total} creators booked`} className="shrink-0">
      <circle cx="42" cy="42" r={r} fill="none" stroke="var(--color-zinc-100)" strokeWidth="9" />
      <circle cx="42" cy="42" r={r} fill="none" stroke={accent ? "var(--color-lens-500)" : "var(--color-zinc-950)"} strokeWidth="9" strokeLinecap="round" strokeDasharray={`${c * pct} ${c}`} transform="rotate(-90 42 42)" />
      <text x="42" y="48" textAnchor="middle" fill="var(--color-zinc-950)" fontSize="17" fontWeight="700" style={{ fontFamily: "var(--font-display)" }}>{done}/{total}</text>
    </svg>
  );
}

function SectionHead({ title, href, label }: { title: string; href?: string; label?: string }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-3">
      <h2 className="font-display text-xl font-bold">{title}</h2>
      {href && <Link href={href} className="group inline-flex items-center gap-1 text-sm text-zinc-500 transition-colors hover:text-zinc-950">{label ?? "See all"}<ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" /></Link>}
    </div>
  );
}

export default async function Page() {
  await connection();
  const s = await getSession();
  const orgId = s?.org.id ?? "";
  const [creatorCount, activeCount, inCampaigns, listCount, liveCount, campaigns, recent, growth, posts, lists] = await Promise.all([
    db.creator.count(),
    db.campaign.count({ where: { orgId, status: "active" } }),
    db.campaignCreator.count({ where: { campaign: { orgId } } }),
    db.list.count({ where: { orgId } }),
    db.campaignCreator.count({ where: { campaign: { orgId }, status: "live" } }),
    db.campaign.findMany({
      where: { orgId }, orderBy: [{ status: "asc" }, { createdAt: "desc" }], take: 4,
      include: { creators: { select: { status: true, fee: true, creatorId: true, creator: { select: { name: true } }, posts: { select: { likes: true, comments: true, shares: true } } } } },
    }),
    db.creator.findMany({ orderBy: [{ createdAt: "desc" }, { engagementRate: "desc" }], take: 8, select: { id: true, name: true, createdAt: true } }),
    db.creatorMetricSnapshot.groupBy({ by: ["date"], _sum: { followers: true }, orderBy: { date: "asc" } }),
    db.post.findMany({
      where: { campaignCreator: { campaign: { orgId } }, postedAt: { not: null } }, orderBy: { postedAt: "desc" }, take: 4,
      select: { postedAt: true, likes: true, comments: true, shares: true, campaignCreator: { select: { creator: { select: { name: true } }, campaign: { select: { name: true } } } } },
    }),
    db.list.findMany({ where: { orgId }, orderBy: { createdAt: "desc" }, take: 2, select: { name: true, createdAt: true, _count: { select: { items: true } } } }),
  ]);

  // Strong fits for the first running campaign: top engagement in its first niche, not already on it.
  const focus = campaigns.find((c) => c.status === "active") ?? null;
  const niche = focus?.niches.split(",").map((x) => x.trim()).filter(Boolean)[0] ?? null;
  const fits = focus && niche
    ? await db.creator.findMany({
        where: { niches: { contains: niche, mode: "insensitive" }, followers: { gte: 100_000 }, id: { notIn: focus.creators.map((x) => x.creatorId) } },
        orderBy: { engagementRate: "desc" }, take: 3,
        select: { id: true, name: true, platform: true, followers: true, engagementRate: true, city: true },
      })
    : [];

  const now = new Date();
  const hour = Number(now.toLocaleString("en-GB", { hour: "numeric", hour12: false, timeZone: IST }));
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const weekday = now.toLocaleDateString("en-IN", { weekday: "long", timeZone: IST });
  const first = s?.user.name.split(" ")[0] ?? "there";
  const series = growth.map((g) => g._sum.followers ?? 0);
  const delta = series.length > 1 && series[0] ? ((series[series.length - 1] - series[0]) / series[0]) * 100 : null;

  const feed = [
    ...posts.map((p) => {
      const eng = p.likes + p.comments + p.shares;
      return { who: p.campaignCreator.creator.name, text: `${p.campaignCreator.creator.name} posted for ${p.campaignCreator.campaign.name}: ${fmtCompact(eng)} engagements`, at: p.postedAt! };
    }),
    ...recent.slice(0, 3).map((c) => ({ who: c.name, text: `${c.name} joined the index`, at: c.createdAt })),
    ...lists.map((l) => ({ who: l.name, text: `List “${l.name}” created with ${l._count.items} creators`, at: l.createdAt })),
    ...campaigns.slice(0, 2).map((c) => ({ who: c.name, text: `Campaign “${c.name}” set up`, at: c.createdAt })),
  ].sort((a, b) => b.at.getTime() - a.at.getTime()).slice(0, 7);

  const headline = liveCount > 0
    ? <>{first === "there" ? "Hey" : `Hey ${first}`}, {liveCount} creator{liveCount === 1 ? " is" : "s are"} <span className="text-lens-500">live</span> right now.</>
    : <>{greet}, {first}.</>;

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0 space-y-10">
        {/* Header: headline + plain-English search */}
        <header className="flex flex-wrap items-end justify-between gap-6">
          <div className="min-w-0">
            <p className="text-sm text-zinc-500">{weekday} · {s?.org.name}</p>
            <h1 className="mt-2 max-w-[17ch] font-display text-[2.4rem] font-extrabold leading-[1.02] sm:text-[3.25rem]">{headline}</h1>
            <dl className="mt-5 flex flex-wrap gap-2 text-sm">
              {[
                { label: "creators indexed", value: creatorCount },
                { label: "active campaigns", value: activeCount },
                { label: "in campaigns", value: inCampaigns },
                { label: "lists", value: listCount },
              ].map((x) => (
                <div key={x.label} className="glass flex items-baseline gap-1.5 rounded-full border px-3.5 py-1.5">
                  <dd className="font-display font-bold tnum"><Count value={x.value} duration={900} /></dd>
                  <dt className="text-zinc-500">{x.label}</dt>
                </div>
              ))}
            </dl>
          </div>
          <form action="/app/ai" className="glass flex h-14 w-full items-center gap-2.5 rounded-[18px] border pl-4 pr-2 sm:w-[400px]">
            <Sparkles className="size-[18px] shrink-0 text-lens-500" aria-hidden />
            <label htmlFor="home-ask" className="sr-only">Describe the creators you need</label>
            <input id="home-ask" name="q" placeholder="Find me Pune food creators…" className="h-full min-w-0 flex-1 bg-transparent text-[15px] placeholder:text-zinc-500 focus:outline-none" />
            <button className="h-10 rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-hover transition-transform active:scale-95">Ask</button>
          </form>
        </header>

        {/* New creators as story rings */}
        {recent.length > 0 && (
          <section aria-label="New in the index">
            <SectionHead title="New in the index" href="/app/discover?sort=recent" />
            <ul className="-mx-1 flex gap-5 overflow-x-auto px-1 pb-1 thin-scroll">
              {recent.map((c, i) => {
                const fresh = now.getTime() - c.createdAt.getTime() < 7 * DAY;
                return (
                  <Reveal as="li" key={c.id} delay={i * 40} className="shrink-0">
                    <Link href={`/app/creators/${c.id}`} className="group flex w-[76px] flex-col items-center gap-2">
                      <span className={`rounded-full p-[2.5px] transition-transform duration-200 group-hover:scale-105 ${fresh ? "bg-lens-500" : "bg-zinc-200"}`}>
                        <span className="block rounded-full border-[3px] border-appbg"><Avatar name={c.name} size={62} className="text-[19px]" /></span>
                      </span>
                      <span className="w-full truncate text-center text-xs text-zinc-700">{c.name.split(" ")[0]}</span>
                    </Link>
                  </Reveal>
                );
              })}
            </ul>
          </section>
        )}

        {/* Campaign cards */}
        <section>
          <SectionHead title="Campaigns" href="/app/campaigns" />
          {campaigns.length === 0 ? (
            <div className="glass flex flex-col items-start gap-3 rounded-[28px] border p-7">
              <p className="font-display text-xl font-bold">No campaigns yet</p>
              <p className="text-sm text-zinc-500">Turn a shortlist into a campaign board and track every creator from first message to final post.</p>
              <ButtonLink href="/app/campaigns/new"><Megaphone className="size-4" />New campaign</ButtonLink>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {campaigns.slice(0, 2).map((c, i) => {
                const total = c.creators.length;
                const booked = c.creators.filter((x) => BOOKED.has(x.status));
                const committed = booked.reduce((n, x) => n + x.fee, 0);
                const live = c.creators.filter((x) => x.status === "live").length;
                const top = c.creators
                  .map((x) => ({ name: x.creator.name, status: x.status, eng: x.posts.reduce((n, p) => n + p.likes + p.comments + p.shares, 0) }))
                  .sort((a, b) => b.eng - a.eng || Number(BOOKED.has(b.status)) - Number(BOOKED.has(a.status)))
                  .slice(0, 2);
                return (
                  <Reveal key={c.id} delay={i * 80}>
                    <Link href={`/app/campaigns/${c.id}`} className="glass group flex h-full flex-col gap-5 rounded-[28px] border p-6 transition-colors hover:border-zinc-300">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          {live > 0
                            ? <span className="inline-flex rounded-full bg-lens-500 px-2.5 py-0.5 text-xs font-semibold text-white">{live} live</span>
                            : <StatusBadge status={c.status} />}
                          <h3 className="mt-3 font-display text-2xl font-bold leading-tight">{c.name}</h3>
                          <p className="mt-1 text-sm capitalize text-zinc-500">{c.goal}{c.end ? ` · ends ${c.end.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" })}` : ""}</p>
                        </div>
                        <ProgressRing done={booked.length} total={total} accent={i === 0} />
                      </div>
                      {top.length > 0 && (
                        <ul className="space-y-2.5">
                          {top.map((t) => (
                            <li key={t.name} className="flex items-center gap-3">
                              <Avatar name={t.name} size={34} />
                              <span className="min-w-0 flex-1 truncate text-sm">{t.name}</span>
                              <span className={`text-[13px] text-zinc-500 ${t.eng > 0 ? "" : "capitalize"}`}>{t.eng > 0 ? `${fmtCompact(t.eng)} engagements` : t.status}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                      <div className="mt-auto border-t border-zinc-200 pt-4">
                        <div className="flex items-center justify-between text-[13px] text-zinc-500">
                          <span><span className="text-zinc-950 tnum">{fmtRupees(committed)}</span> of {fmtRupees(c.budget)}</span>
                          <span className="inline-flex items-center gap-1 font-semibold text-zinc-950">Open board<ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" /></span>
                        </div>
                        <Meter value={committed} max={c.budget} className="mt-2.5 h-1" />
                      </div>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          )}
        </section>

        {/* Strong fits as poster cards */}
        {focus && fits.length > 0 && (
          <section>
            <SectionHead title={`Top ${niche} creators for ${focus.name}`} href={`/app/discover?niches=${encodeURIComponent(niche!)}&sort=engagement`} label="More" />
            <div className="grid gap-4 sm:grid-cols-3">
              {fits.map((f, i) => {
                const tone = POSTER_TONES[i % POSTER_TONES.length];
                return (
                  <Reveal key={f.id} delay={i * 70}>
                    <Link href={`/app/creators/${f.id}`} className="glass group block overflow-hidden rounded-[28px] border transition-colors hover:border-zinc-300">
                      <div aria-hidden style={tone} className="flex h-28 items-end overflow-hidden px-4 font-display text-[7rem] font-extrabold leading-[0.8] tracking-[-0.04em] transition-transform duration-300">
                        <span className="translate-y-1 transition-transform duration-300 group-hover:-translate-y-0.5">{initials(f.name)}</span>
                      </div>
                      <div className="space-y-2 p-5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-display text-lg font-bold">{f.name}</span>
                          <PlatformIcon platform={f.platform} />
                        </div>
                        <p className="flex gap-4 text-[13px] text-zinc-500">
                          <span><b className="font-semibold text-zinc-950 tnum">{fmtCompact(f.followers)}</b> followers</span>
                          <span><b className="font-semibold text-zinc-950 tnum">{f.engagementRate.toFixed(1)}%</b> ER</span>
                        </p>
                      </div>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Right rail: audience + activity */}
      <aside className="min-w-0 space-y-8 xl:border-l xl:border-zinc-200/70 xl:pl-8">
        {series.length > 1 && (
          <div className="glass rounded-[24px] border p-5">
            <p className="text-[13px] text-zinc-500">Indexed audience</p>
            <p className="mt-1 font-display text-[2.6rem] font-extrabold leading-none tnum"><Count value={series[series.length - 1]} kind="compact" /></p>
            {delta !== null && <p className="mt-1.5 text-[13px] font-semibold text-lens-500">{delta >= 0 ? "+" : ""}{delta.toFixed(1)}% in 12 months</p>}
            <Sparkline values={series} label="Total followers across indexed creators over 12 months" className="mt-4 h-16 w-full" />
          </div>
        )}

        <section>
          <h2 className="mb-4 font-display text-xl font-bold">Activity</h2>
          {feed.length === 0 ? <p className="text-sm text-zinc-500">Nothing yet. Activity from campaigns, lists and imports shows up here.</p> : (
            <ol className="space-y-5">
              {feed.map((e, i) => (
                <Reveal as="li" key={`${e.text}-${i}`} delay={i * 40} className="flex gap-3">
                  <Avatar name={e.who} size={34} />
                  <div className="min-w-0">
                    <p className="text-sm leading-snug">{e.text}</p>
                    <p className="mt-0.5 text-xs text-zinc-500">{ago(e.at, now)}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
          )}
        </section>

        <section>
          <h2 className="mb-3 font-display text-xl font-bold">Shortcuts</h2>
          <div className="grid gap-2">
            {[
              { href: "/app/campaigns/new", label: "Start a campaign", icon: ArrowUpRight },
              { href: "/app/lists", label: "Build a shortlist", icon: ListPlus },
              { href: "/app/import", label: "Import creators", icon: Upload },
            ].map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} className="glass group flex items-center justify-between rounded-2xl border px-4 py-3 text-sm transition-colors hover:border-zinc-300">{label}<Icon className="size-4 text-zinc-500 transition-[transform,color] duration-200 group-hover:translate-x-0.5 group-hover:text-lens-500" /></Link>
            ))}
          </div>
        </section>
      </aside>
    </div>
  );
}
