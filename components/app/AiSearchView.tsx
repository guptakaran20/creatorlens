"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Search, X, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { AiBadge, Badge } from "@/components/ui/badge";
import { Avatar, EmptyState, Skeleton } from "@/components/ui/misc";
import { THead, TH, TR, TD } from "@/components/ui/table";
import { fmtCompact, fmtPriceRange, fmtRupees } from "@/lib/format";
import { NicheCell, PlatformTag, TableShell, headCls, tdCls, thCls } from "./CreatorCards";
import { cn } from "@/lib/cn";

type Filters = {
  platforms?: string[]; niches?: string[]; cities?: string[]; followersMin?: number; followersMax?: number;
  erMin?: number; priceMax?: number; keywords?: string[]; sort?: string;
};
type Creator = { id: string; name: string; handle: string; platform: string; niches: string; city: string; followers: number; engagementRate: number; priceMin: number; priceMax?: number; avatarUrl: string | null };
const EXAMPLES = ["fitness creators in Mumbai under 50k followers with 4%+ engagement", "tech reviewers on YouTube between 100k and 500k followers", "food creators in Delhi with price under ₹20,000"];
type Result = { filters: Filters; explanation: string; items: Creator[]; total: number; source: "ai" | "heuristic"; capReached?: boolean };
type Camp = { id: string; name: string };
type Fit = { score: number; verdict: string; source: "ai" | "heuristic" };

type Chip = { key: string; label: string; remove: (f: Filters) => Filters };
function chipsFor(f: Filters): Chip[] {
  const out: Chip[] = [];
  const list = (k: "platforms" | "niches" | "cities" | "keywords", prefix: string) =>
    (f[k] ?? []).forEach((v) => out.push({ key: `${k}:${v}`, label: `${prefix}${v}`, remove: (x) => ({ ...x, [k]: (x[k] ?? []).filter((y) => y !== v) }) }));
  list("platforms", ""); list("niches", ""); list("cities", ""); list("keywords", "\"");
  const num = (k: "followersMin" | "followersMax" | "erMin" | "priceMax", label: string) => {
    if (f[k] != null) out.push({ key: k, label, remove: (x) => ({ ...x, [k]: undefined }) });
  };
  num("followersMin", `Followers ≥ ${fmtCompact(f.followersMin ?? 0)}`);
  num("followersMax", `Followers ≤ ${fmtCompact(f.followersMax ?? 0)}`);
  num("erMin", `ER ≥ ${f.erMin}%`);
  num("priceMax", `Price ≤ ${fmtRupees(f.priceMax ?? 0)}`);
  if (f.sort) out.push({ key: "sort", label: `Sort: ${f.sort}`, remove: (x) => ({ ...x, sort: undefined }) });
  return out;
}

const STEPS = ["Reading your query", "Extracting filters", "Matching creators", "Ranking results"];
function Thinking() {
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((x) => Math.min(x + 1, STEPS.length - 1)), 700); return () => clearInterval(t); }, []);
  return (
    <div role="status" aria-live="polite" className="animate-fade-in space-y-4 rounded-card border border-zinc-200 bg-card p-5 shadow-card">
      <div className="flex items-center gap-3">
        <span className="relative grid size-8 place-items-center rounded-full bg-zinc-950 text-white"><Sparkles className="size-4 animate-pulse" /><span className="absolute inset-0 animate-ping rounded-full bg-lens-500/30" /></span>
        <div>
          <p className="flex items-center gap-2 text-sm font-medium">{STEPS[i]}<span className="flex gap-0.5" aria-hidden>{[0, 1, 2].map((d) => <span key={d} className="think-dot size-1 rounded-full bg-lens-500" style={{ animationDelay: `${d * 140}ms` }} />)}</span></p>
          <p className="label-mono mt-0.5">Step {i + 1} of {STEPS.length}</p>
        </div>
      </div>
      <div className="space-y-2.5">{[88, 72, 80, 60].map((w, k) => <Skeleton key={k} className="h-9" style={{ width: `${w}%` }} />)}</div>
    </div>
  );
}

const RECENT_KEY = "cl:ai-recent";
function loadRecent(): string[] {
  try { const v = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]"); return Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 6) : []; } catch { return []; }
}

/** Shown before the first search: how the query becomes filters, with a worked example. */
function Intro({ onPick, recent, onClearRecent }: { onPick: (q: string) => void; recent: string[]; onClearRecent: () => void }) {
  const steps = [
    { n: "01", t: "Describe the brief", b: "Niche, city, size, engagement and budget, in your own words." },
    { n: "02", t: "Check the filters", b: "Every condition we extract becomes a chip. Remove any that are wrong." },
    { n: "03", t: "Score against a campaign", b: "Rank the top matches 0–100 for fit, with reasons and risks." },
  ];
  const demo = ["fitness", "Mumbai", "Followers ≤ 50K", "ER ≥ 4%"];
  return (
    <div className="animate-fade-in space-y-5">
      {recent.length > 0 && (
        <section>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="label-mono">Recent</h2>
            <button type="button" onClick={onClearRecent} className="text-xs text-zinc-500 hover:text-zinc-900">Clear</button>
          </div>
          <ul className="divide-y divide-zinc-100 overflow-hidden rounded-card border border-zinc-200 bg-card">
            {recent.map((q) => (
              <li key={q}>
                <button type="button" onClick={() => onPick(q)} className="group flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-zinc-950">
                  <Clock className="size-3.5 shrink-0 text-zinc-400" /><span className="min-w-0 flex-1 truncate">{q}</span>
                  <ArrowRight className="size-3.5 shrink-0 -translate-x-1 text-zinc-400 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="grid overflow-hidden rounded-card border border-zinc-200 bg-card shadow-card lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <ol className="divide-y divide-zinc-200 border-b border-zinc-200 lg:border-b-0 lg:border-r">
          {steps.map((x) => (
            <li key={x.n} className="flex gap-4 px-5 py-4">
              <span className="font-mono text-xs text-lens-600 tnum">{x.n}</span>
              <div><p className="text-sm font-medium text-zinc-950">{x.t}</p><p className="mt-0.5 text-[13px] leading-relaxed text-zinc-500">{x.b}</p></div>
            </li>
          ))}
        </ol>
        <div className="flex flex-col justify-center gap-4 bg-lens-500 px-5 py-6 text-white">
          <p className="label-mono !text-current opacity-70">Example</p>
          <p className="font-display text-lg font-bold leading-snug">“fitness creators in Mumbai under 50k followers with 4%+ engagement”</p>
          <div className="flex flex-wrap gap-1.5">
            {demo.map((d, i) => (
              <span key={d} className="chip-in rounded-full border border-current/25 px-2.5 py-1 font-mono text-[11px] font-semibold" style={{ animationDelay: `${300 + i * 90}ms` }}>{d}</span>
            ))}
          </div>
          <button type="button" onClick={() => onPick(EXAMPLES[0])} className="group inline-flex w-fit items-center gap-1.5 text-[13px] font-semibold underline-offset-2 hover:underline">
            Run this example<ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </section>
      <div className="flex flex-wrap items-center gap-2">
        <span className="label-mono">Try</span>
        {EXAMPLES.slice(1).map((x) => (
          <button key={x} type="button" onClick={() => onPick(x)} className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-left text-xs text-zinc-600 shadow-[0_1px_1px_rgb(0_0_0/0.03)] transition-[border-color,color,transform] hover:-translate-y-px hover:border-zinc-400 hover:text-zinc-900 active:translate-y-0">{x}</button>
        ))}
      </div>
    </div>
  );
}

export function AiSearchView({ initialQuery }: { initialQuery: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [res, setRes] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [campaigns, setCampaigns] = useState<Camp[]>([]);
  const [campaignId, setCampaignId] = useState("");
  const [fits, setFits] = useState<Record<string, Fit | null>>({});
  const [scoring, setScoring] = useState(false);
  const ran = useRef(false);
  const [recent, setRecent] = useState<string[]>([]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setRecent(loadRecent()), []);
  function remember(q: string) {
    const next = [q, ...loadRecent().filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 6);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(next)); } catch {}
    setRecent(next);
  }

  async function post(body: object) {
    setBusy(true); setError(""); setFits({});
    try {
      const r = await fetch("/api/ai/search", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "Search failed");
      setRes(j);
      if ("query" in body && typeof body.query === "string" && body.query.trim()) remember(body.query.trim());
    } catch (e) { setError(e instanceof Error ? e.message : "Search failed"); }
    setBusy(false);
  }
  const run = () => query.trim() && post({ query: query.trim() });

  useEffect(() => {
    if (!ran.current && initialQuery.trim()) { ran.current = true; post({ query: initialQuery.trim() }); }
    fetch("/api/campaigns").then((r) => r.json()).then((j) => { setCampaigns(j.items ?? []); if (j.items?.[0]) setCampaignId(j.items[0].id); }).catch(() => {});
  }, [initialQuery]);

  function editFilters(next: Filters) { post({ query: query.trim() || "filters", filters: next }); }

  async function scoreAll() {
    if (!res || !campaignId) return;
    setScoring(true);
    try {
      const ids = res.items.slice(0, 20).map((c) => c.id);
      const r = await fetch("/api/ai/fit/bulk", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ creatorIds: ids, campaignId }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "Scoring failed");
      setFits(j.results);
      toast.success(`Scored ${ids.length} creators`);
    } catch (e) { toast.error(e instanceof Error ? e.message : "Scoring failed"); }
    setScoring(false);
  }

  const chips = res ? chipsFor(res.filters) : [];
  const hasFits = Object.keys(fits).length > 0;
  return (
    <div className="space-y-5">
      <form onSubmit={(e) => { e.preventDefault(); run(); }} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} maxLength={300} aria-label="Search query" placeholder="e.g. fitness creators in Mumbai under 50k followers with 4%+ engagement" className="h-11 pl-9" />
        </div>
        <Button type="submit" size="lg" loading={busy} disabled={busy || !query.trim()}>{!busy && <Sparkles className="size-4" />}{busy ? "Searching" : "Search"}</Button>
      </form>
      {!res && !busy && (
        <Intro
          recent={recent}
          onPick={(x) => { setQuery(x); post({ query: x }); }}
          onClearRecent={() => { try { localStorage.removeItem(RECENT_KEY); } catch {} setRecent([]); }}
        />
      )}
      {busy && <Thinking />}
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}

      {res && !busy && (
        <>
          <div className="space-y-2" aria-live="polite">
            <div className="flex flex-wrap items-center gap-2">
              <AiBadge source={res.source} />
              <span className="text-sm text-zinc-700">{res.explanation}</span>
              {res.capReached && <span className="text-xs text-zinc-500">Daily AI cap reached; rule-based parsing used.</span>}
            </div>
            <div className="flex flex-wrap gap-2">
              {chips.length === 0 && <span className="text-sm text-zinc-500">No filters detected.</span>}
              {chips.map((c, ci) => (
                <Badge key={c.key} tone="niche" className="chip-in gap-1 rounded-full pl-2.5 pr-1 normal-case" style={{ animationDelay: `${ci * 55}ms` }}>
                  {c.label}
                  <button type="button" aria-label={`Remove filter ${c.label}`} onClick={() => editFilters(c.remove(res.filters))} className="rounded-full p-0.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"><X className="size-3" /></button>
                </Badge>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-zinc-500"><span className="font-mono tnum text-zinc-900">{res.total}</span> creators match{res.total > res.items.length ? `, showing ${res.items.length}` : ""}</p>
            {res.items.length > 0 && (
              campaigns.length ? (
                <div className="flex items-center gap-2">
                  <Select aria-label="Campaign" value={campaignId} onChange={(e) => setCampaignId(e.target.value)} className="max-w-[14rem]">
                    {campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </Select>
                  <Button variant="secondary" onClick={scoreAll} loading={scoring} disabled={scoring}>{scoring ? "Scoring" : `Score fit vs campaign (top ${Math.min(20, res.items.length)})`}</Button>
                </div>
              ) : <Link href="/app/campaigns/new" className="text-sm text-zinc-900 underline underline-offset-2">Create a campaign to score fit</Link>
            )}
          </div>

          {res.items.length === 0 ? (
            <EmptyState art="search" title="No creators match" body="Remove a filter chip or rephrase your query." />
          ) : (
            <TableShell>
              <table className="w-full min-w-[720px] text-left text-sm">
                <THead className={headCls}><tr><TH className={thCls}>Creator</TH><TH className={thCls}>Niche</TH><TH className={thCls}>City</TH><TH className={cn(thCls, "text-right")}>Followers</TH><TH className={cn(thCls, "text-right")}>ER</TH><TH className={cn(thCls, "text-right")}>Price</TH>{hasFits && <TH className={cn(thCls, "text-right")}>Fit</TH>}</tr></THead>
                <tbody>
                  {res.items.map((c, ri) => {
                    const f = fits[c.id];
                    return (
                      <TR key={c.id} className="card-in" style={{ animationDelay: `${Math.min(ri, 14) * 30}ms` }}>
                        <TD className={tdCls}>
                          <Link href={`/app/creators/${c.id}`} className="flex items-center gap-2.5">
                            <Avatar name={c.name} src={c.avatarUrl} size={32} />
                            <span className="min-w-0"><span className="block truncate text-[13.5px] font-medium leading-tight hover:text-lens-600">{c.name}</span><span className="mt-0.5 flex items-center gap-1.5 text-xs leading-tight text-zinc-500"><PlatformTag platform={c.platform} />@{c.handle}</span></span>
                          </Link>
                        </TD>
                        <TD className={tdCls}><NicheCell niches={c.niches} /></TD>
                        <TD className={cn(tdCls, "whitespace-nowrap text-zinc-600")}>{c.city || "-"}</TD>
                        <TD className={cn(tdCls, "text-right font-mono tnum")}>{fmtCompact(c.followers)}</TD>
                        <TD className={cn(tdCls, "text-right font-mono tnum")}>{c.engagementRate.toFixed(2)}%</TD>
                        <TD className={cn(tdCls, "whitespace-nowrap text-right font-mono tnum text-zinc-600")}>{c.priceMin > 0 ? fmtPriceRange(c.priceMin, c.priceMax ?? c.priceMin) : "On request"}</TD>
                        {hasFits && <TD className={cn(tdCls, "text-right")}>{f ? <span className="inline-flex items-center justify-end gap-1.5 font-mono font-medium tnum">{f.score}<AiBadge source={f.source} /></span> : <span className="text-zinc-400">-</span>}</TD>}
                      </TR>
                    );
                  })}
                </tbody>
              </table>
            </TableShell>
          )}
        </>
      )}
    </div>
  );
}
