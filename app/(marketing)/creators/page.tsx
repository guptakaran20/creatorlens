import Link from "next/link";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { ArrowRight, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { CountUp, Reveal } from "@/components/motion";
import { Sparkline } from "@/components/marketing/pages/sparkline";
import { cn } from "@/lib/cn";
import { CITIES, NICHES, PLATFORMS, fmtCompact, fmtNum, fmtPriceRange } from "@/lib/format";
import { SourceTag } from "./source-tag";
import { Initials } from "./initials";

const PAGE_SIZE = 25;

type SP = Record<string, string | string[] | undefined>;
const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
const num = (v: string | string[] | undefined) => {
  const n = Number(str(v));
  return Number.isFinite(n) && str(v) !== undefined ? n : undefined;
};

export const instant = false;

export default async function CreatorsPage({ searchParams }: { searchParams: Promise<SP> }) {
  await connection();
  const sp = await searchParams;
  const platform = str(sp.platform);
  const niche = str(sp.niche);
  const city = str(sp.city);
  const q = str(sp.q);
  const minFollowers = num(sp.minFollowers);
  const maxFollowers = num(sp.maxFollowers);
  const minEngagement = num(sp.minEngagement);
  const page = Math.max(1, Math.floor(num(sp.page) ?? 1));

  const where = {
    ...(q && { OR: [{ name: { contains: q, mode: "insensitive" as const } }, { handle: { contains: q, mode: "insensitive" as const } }] }),
    ...(platform && { platform }),
    ...(niche && { niches: { contains: niche, mode: "insensitive" as const } }),
    ...(city && { city }),
    ...((minFollowers !== undefined || maxFollowers !== undefined) && {
      followers: {
        ...(minFollowers !== undefined && { gte: minFollowers }),
        ...(maxFollowers !== undefined && { lte: maxFollowers }),
      },
    }),
    ...(minEngagement !== undefined && { engagementRate: { gte: minEngagement } }),
  };

  const [indexed, total, creators] = await Promise.all([
    db.creator.count(),
    db.creator.count({ where }),
    db.creator.findMany({
      where,
      orderBy: { followers: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  // One indexed query for the 12-month trend of every row on this page.
  const snapRows = creators.length
    ? await db.creatorMetricSnapshot.findMany({ where: { creatorId: { in: creators.map((c) => c.id) } }, orderBy: { date: "asc" }, select: { creatorId: true, followers: true } })
    : [];
  const trend = new Map<string, number[]>();
  for (const r of snapRows) {
    const arr = trend.get(r.creatorId) ?? [];
    arr.push(r.followers);
    trend.set(r.creatorId, arr);
  }

  const qs = (overrides: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    const base: Record<string, string | number | undefined> = {
      q, platform, niche, city, minFollowers, maxFollowers, minEngagement, ...overrides,
    };
    for (const [k, v] of Object.entries(base)) if (v !== undefined && v !== "") p.set(k, String(v));
    return `?${p.toString()}`;
  };

  const input = "h-10 w-full rounded-control border border-zinc-300 bg-white px-3 text-sm text-zinc-900 transition-colors hover:border-zinc-400 focus:border-zinc-900 focus:outline-none";
  const lbl = "label-mono block space-y-1.5";
  const hasFilters = [q, platform, niche, city, minFollowers, maxFollowers, minEngagement].some((v) => v !== undefined);
  const advancedOpen = [city, minFollowers, maxFollowers, minEngagement].some((v) => v !== undefined);
  const chip = (active: boolean) => cn("inline-flex h-8 shrink-0 items-center rounded-full border px-3.5 text-[13px] font-medium capitalize transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.97]", active ? "border-zinc-950 bg-zinc-950 text-white" : "border-zinc-300 bg-white text-zinc-700 hover:border-zinc-900");

  // 1 … 4 5 [6] 7 8 … 20
  const pageList: (number | "gap")[] = [];
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1) pageList.push(i);
    else if (pageList[pageList.length - 1] !== "gap") pageList.push("gap");
  }

  return (
    <div className="space-y-8">
      <header className="relative isolate overflow-hidden rounded-hero bg-zinc-950 px-6 py-10 text-white sm:px-10 sm:py-14">
        <div aria-hidden className="dot-grid absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom_left,black,transparent_75%)]" />
        <p className="label-mono mb-5 flex items-center gap-3 !text-zinc-400"><span className="h-px w-6 bg-zinc-600" aria-hidden />Directory</p>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <h1 className="font-display text-[2.75rem] sm:text-7xl">Creators</h1>
          <p className="text-right">
            <span className="block font-display text-5xl tnum text-lens-500 sm:text-6xl"><CountUp value={indexed} /></span>
            <span className="label-mono !text-zinc-400">creators indexed</span>
          </p>
        </div>
        <form method="GET" role="search" className="mt-8 flex max-w-2xl gap-2">
          {platform && <input type="hidden" name="platform" value={platform} />}
          {niche && <input type="hidden" name="niche" value={niche} />}
          {city && <input type="hidden" name="city" value={city} />}
          {minFollowers !== undefined && <input type="hidden" name="minFollowers" value={minFollowers} />}
          {maxFollowers !== undefined && <input type="hidden" name="maxFollowers" value={maxFollowers} />}
          {minEngagement !== undefined && <input type="hidden" name="minEngagement" value={minEngagement} />}
          <label className="relative flex-1">
            <span className="sr-only">Search creators by name or handle</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-500" aria-hidden />
            <input name="q" defaultValue={q ?? ""} placeholder="Search by name or handle" className="h-11 w-full rounded-control border border-zinc-700 bg-zinc-900 pl-10 pr-3 text-[15px] text-white placeholder:text-zinc-500 transition-colors hover:border-zinc-500 focus:border-lens-500 focus:outline-none" />
          </label>
          <button type="submit" className={buttonClasses("coral", "lg")}>Search</button>
        </form>
        <p className="mt-5 max-w-2xl text-sm text-zinc-400">Records are synthetic demo data unless tagged otherwise.</p>
      </header>

      <Reveal className="space-y-4">
        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]" aria-label="Platform">
          <Link href={qs({ platform: undefined, page: undefined })} className={chip(!platform)} aria-current={!platform ? "true" : undefined}>All platforms</Link>
          {PLATFORMS.map((p) => <Link key={p} href={qs({ platform: p, page: undefined })} className={chip(platform === p)} aria-current={platform === p ? "true" : undefined}>{p}</Link>)}
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]" aria-label="Niche">
          <Link href={qs({ niche: undefined, page: undefined })} className={chip(!niche)} aria-current={!niche ? "true" : undefined}>Any niche</Link>
          {NICHES.map((n) => <Link key={n} href={qs({ niche: n, page: undefined })} className={chip(niche === n)} aria-current={niche === n ? "true" : undefined}>{n}</Link>)}
        </div>
        <details className="group border-y border-zinc-200 py-3" open={advancedOpen}>
          <summary className="label-mono flex cursor-pointer list-none items-center gap-2 !text-zinc-900 hover:!text-lens-600 [&::-webkit-details-marker]:hidden">
            <ChevronRight className="size-3.5 transition-transform duration-200 group-open:rotate-90" aria-hidden />More filters
          </summary>
          <form method="GET" className="mt-4 grid gap-x-4 gap-y-4 pb-2 sm:grid-cols-2 lg:grid-cols-4">
            {q && <input type="hidden" name="q" value={q} />}
            {platform && <input type="hidden" name="platform" value={platform} />}
            {niche && <input type="hidden" name="niche" value={niche} />}
            <label className={lbl}>
              City
              <select name="city" defaultValue={city ?? ""} className={input}>
                <option value="">Any</option>
                {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label className={lbl}>
              Min followers
              <input type="number" name="minFollowers" min={0} defaultValue={minFollowers ?? ""} className={input} />
            </label>
            <label className={lbl}>
              Max followers
              <input type="number" name="maxFollowers" min={0} defaultValue={maxFollowers ?? ""} className={input} />
            </label>
            <label className={lbl}>
              Min engagement %
              <input type="number" step="0.1" name="minEngagement" min={0} defaultValue={minEngagement ?? ""} className={input} />
            </label>
            <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
              <button type="submit" className={buttonClasses("primary", "md")}>Apply filters</button>
              {hasFilters && <Link href="/creators" className={buttonClasses("secondary", "md")}>Reset all</Link>}
            </div>
          </form>
        </details>
        <p className="text-sm text-zinc-600"><span className="font-mono tnum text-zinc-900">{fmtNum(total)}</span> {hasFilters ? "match these filters" : "in the directory"}, sorted by followers.{hasFilters && <> <Link href="/creators" className="link-draw text-zinc-900">Clear filters</Link></>}</p>
      </Reveal>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[60rem] text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-900 text-left">
              {["Creator", "Platform", "City", "Niches"].map((h) => <th key={h} className="label-mono py-3 pr-4 font-normal">{h}</th>)}
              <th className="label-mono py-3 pr-4 font-normal">12 mo</th>
              {["Followers", "Engagement", "Rate"].map((h) => <th key={h} className="label-mono py-3 pr-4 text-right font-normal">{h}</th>)}
              <th className="label-mono py-3 font-normal">Source</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {creators.length === 0 && (
              <tr><td colSpan={9} className="py-16 text-center text-zinc-500">No creators match these filters. Widen the follower range or <Link href="/creators" className="link-draw text-zinc-900">reset</Link>.</td></tr>
            )}
            {creators.map((c) => (
              <tr key={c.id} className="group transition-colors duration-150 hover:bg-zinc-50">
                <td className="py-3 pr-4">
                  <Link href={`/creators/${c.handle}`} className="flex items-center gap-3 focus-visible:rounded-sm">
                    <Initials name={c.name} className="size-9 rounded-full text-[13px]" />
                    <span>
                      <span className="flex items-center gap-1.5 font-medium text-zinc-900">{c.name}<ArrowRight className="nudge size-3.5 text-zinc-300 transition-colors group-hover:text-lens-600" aria-hidden /></span>
                      <span className="block font-mono text-xs text-zinc-500">@{c.handle}</span>
                    </span>
                  </Link>
                </td>
                <td className="py-3 pr-4 capitalize">{c.platform}</td>
                <td className="py-3 pr-4">{c.city}</td>
                <td className="py-3 pr-4 capitalize text-zinc-600">{c.niches.split(",").join(", ")}</td>
                <td className="py-3 pr-4"><Sparkline values={trend.get(c.id) ?? []} /></td>
                <td className="py-3 pr-4 text-right font-mono tnum">{fmtCompact(c.followers)}</td>
                <td className="py-3 pr-4 text-right font-mono tnum">{c.engagementRate.toFixed(2)}%</td>
                <td className="whitespace-nowrap py-3 pr-4 text-right font-mono tnum">{fmtPriceRange(c.priceMin, c.priceMax)}</td>
                <td className="py-3"><SourceTag source={c.source} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <nav className="flex flex-wrap items-center justify-between gap-3 text-sm" aria-label="Pagination">
        {page > 1 ? (
          <Link href={qs({ page: page - 1 })} className={buttonClasses("secondary", "sm", "group")}><ChevronLeft className="size-4 transition-transform group-hover:-translate-x-0.5" aria-hidden />Previous</Link>
        ) : <span className={buttonClasses("secondary", "sm", "pointer-events-none opacity-40")}><ChevronLeft className="size-4" aria-hidden />Previous</span>}
        <ol className="order-last flex w-full items-center justify-center gap-1 sm:order-none sm:w-auto">
          {pageList.map((n, i) => n === "gap" ? <li key={`g${i}`} className="px-1 text-zinc-400" aria-hidden>…</li> : (
            <li key={n}>
              <Link href={qs({ page: n })} aria-current={n === page ? "page" : undefined} aria-label={`Page ${n}`} className={cn("grid h-8 min-w-8 place-items-center rounded-control px-2 font-mono text-[13px] tnum transition-colors", n === page ? "bg-zinc-950 text-white" : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900")}>{n}</Link>
            </li>
          ))}
        </ol>
        {page < pages ? (
          <Link href={qs({ page: page + 1 })} className={buttonClasses("secondary", "sm", "group")}>Next<ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden /></Link>
        ) : <span className={buttonClasses("secondary", "sm", "pointer-events-none opacity-40")}>Next<ChevronRight className="size-4" aria-hidden /></span>}
      </nav>
    </div>
  );
}
