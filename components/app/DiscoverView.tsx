"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { ChevronDown, Download, GitCompare, LayoutGrid, Rows3, Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { Button, ButtonLink, buttonClasses } from "@/components/ui/button";
import { toast } from "sonner";
import { Checkbox, Input, Label, Select } from "@/components/ui/form";
import { Avatar, EmptyState } from "@/components/ui/misc";
import { Sheet } from "@/components/ui/overlay";
import { Pagination, TD, TH, THead, TR } from "@/components/ui/table";
import { CITIES, NICHES, PLATFORMS, fmtCompact, fmtNum, fmtRupees } from "@/lib/format";
import { cn } from "@/lib/cn";
import { AddToListButton, type ListOpt } from "./AddToList";
import { SavedViews, normalizeQs } from "./SavedViews";
import { CreatorGridCard, CreatorIdentity, NicheCell, OriginBadge, TableShell, headCls, priceShort, tdCls, thCls, type CreatorRow } from "./CreatorCards";

const FILTER_KEYS = ["q", "platform", "niches", "followersMin", "followersMax", "erMin", "city", "priceMax", "origin", "hasContact"] as const;

function Group({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  return (
    <details open={defaultOpen} className="group border-t border-zinc-200 first:border-t-0">
      <summary className="flex cursor-pointer list-none items-center justify-between py-2.5 text-[13px] font-medium text-zinc-900 [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="size-3.5 text-zinc-400 transition-transform group-open:rotate-180" />
      </summary>
      <div className="space-y-2.5 pb-3.5">{children}</div>
    </details>
  );
}

export function DiscoverView({ items, total, page, pages, lists }: { items: CreatorRow[]; total: number; page: number; pages: number; lists: ListOpt[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const [picked, setPicked] = useState<Record<string, CreatorRow>>({});
  const sel = Object.keys(picked);
  const setSel = (ids: string[]) => setPicked((p) => Object.fromEntries(ids.map((id) => [id, p[id] ?? items.find((i) => i.id === id)!]).filter(([, r]) => r)));
  const [sheet, setSheet] = useState(false);
  // Keep the selection bar mounted for its exit animation after the last item is deselected.
  const [prevLen, setPrevLen] = useState(0);
  const [hold, setHold] = useState(false);
  const [lastCount, setLastCount] = useState(0);
  if (sel.length !== prevLen) { setPrevLen(sel.length); setHold(sel.length === 0 && prevLen > 0); if (sel.length > 0) setLastCount(sel.length); }
  useEffect(() => {
    if (!hold) return;
    const t = setTimeout(() => setHold(false), 190);
    return () => clearTimeout(t);
  }, [hold]);
  const barMounted = sel.length > 0 || hold;
  // Poster cards by default; the dense table is one click away.
  const view = sp.get("view") === "table" ? "table" : "grid";
  const niches = (sp.get("niches") ?? "").split(",").filter(Boolean);

  function update(patch: Record<string, string | undefined>) {
    const p = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) { if (v) p.set(k, v); else p.delete(k); }
    if (!("page" in patch)) p.delete("page");
    const qs = p.toString();
    start(() => router.push(qs ? `${pathname}?${qs}` : pathname));
  }
  const toggle = (id: string) => setPicked((p) => {
    if (p[id]) { const { [id]: _drop, ...rest } = p; void _drop; return rest; }
    const row = items.find((i) => i.id === id);
    return row ? { ...p, [id]: row } : p;
  });
  const allOn = items.length > 0 && items.every((i) => sel.includes(i.id));
  const hrefFor = (n: number) => { const p = new URLSearchParams(sp.toString()); p.set("page", String(n)); return `${pathname}?${p.toString()}`; };

  // Active filter chips
  const chips: { key: string; label: string; clear: Record<string, string | undefined> }[] = [];
  if (sp.get("q")) chips.push({ key: "q", label: `“${sp.get("q")}”`, clear: { q: undefined } });
  if (sp.get("platform")) chips.push({ key: "platform", label: sp.get("platform")!, clear: { platform: undefined } });
  niches.forEach((n) => chips.push({ key: `n-${n}`, label: n, clear: { niches: niches.filter((x) => x !== n).join(",") || undefined } }));
  if (sp.get("city")) chips.push({ key: "city", label: sp.get("city")!, clear: { city: undefined } });
  if (sp.get("followersMin")) chips.push({ key: "fmin", label: `≥ ${fmtCompact(Number(sp.get("followersMin")))} followers`, clear: { followersMin: undefined } });
  if (sp.get("followersMax")) chips.push({ key: "fmax", label: `≤ ${fmtCompact(Number(sp.get("followersMax")))} followers`, clear: { followersMax: undefined } });
  if (sp.get("erMin")) chips.push({ key: "er", label: `ER ≥ ${sp.get("erMin")}%`, clear: { erMin: undefined } });
  if (sp.get("priceMax")) chips.push({ key: "price", label: `Price ≤ ${fmtRupees(Number(sp.get("priceMax")))}`, clear: { priceMax: undefined } });
  if (sp.get("origin")) chips.push({ key: "origin", label: sp.get("origin") === "synthetic" ? "Synthetic data" : "Public source", clear: { origin: undefined } });
  if (sp.get("hasContact")) chips.push({ key: "contact", label: "Has contact email", clear: { hasContact: undefined } });
  const active = FILTER_KEYS.some((k) => sp.get(k));
  const clearAll = () => start(() => router.push(sp.get("view") ? `${pathname}?view=${sp.get("view")}` : pathname));

  const field = (pre: string, name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => {
    const id = `${pre}-${name}`;
    return (
    <div className="min-w-0">
      <Label htmlFor={id} className="mb-1 text-xs text-zinc-500">{label}</Label>
      <Input id={id} key={sp.get(name) ?? ""} defaultValue={sp.get(name) ?? ""} onBlur={(e) => e.target.value !== (sp.get(name) ?? "") && update({ [name]: e.target.value || undefined })}
        onKeyDown={(e) => e.key === "Enter" && update({ [name]: e.currentTarget.value || undefined })} className="h-9" {...props} />
    </div>
    );
  };

  // Rendered twice (desktop rail + mobile sheet), so ids need a per-instance prefix.
  const filterPanel = (pre: string) => (
    <div>
      <Group title="Search">{field(pre, "q", "Name or handle", { placeholder: "e.g. riya" })}</Group>
      <Group title="Platform">
        <Select id={`${pre}-platform`} aria-label="Platform" className="h-9" value={sp.get("platform") ?? ""} onChange={(e) => update({ platform: e.target.value || undefined })}>
          <option value="">Any</option>{PLATFORMS.map((p) => <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>)}
        </Select>
      </Group>
      <Group title="Niche">
        <div className="grid grid-cols-2 gap-x-2 gap-y-1.5">
          {NICHES.map((n) => (
            <Checkbox key={n} label={<span className="text-[13px] capitalize">{n}</span>} checked={niches.includes(n)}
              onChange={() => update({ niches: (niches.includes(n) ? niches.filter((x) => x !== n) : [...niches, n]).join(",") || undefined })} />
          ))}
        </div>
      </Group>
      <Group title="Audience">
        <div className="grid grid-cols-2 gap-2">{field(pre, "followersMin", "Min followers", { type: "number", min: 0, placeholder: "0" })}{field(pre, "followersMax", "Max followers", { type: "number", min: 0, placeholder: "Any" })}</div>
        {field(pre, "erMin", "Min engagement %", { type: "number", step: "0.1", min: 0, placeholder: "e.g. 3" })}
      </Group>
      <Group title="Location & budget">
        <div>
          <Label htmlFor={`${pre}-city`} className="mb-1 text-xs text-zinc-500">City</Label>
          <Select id={`${pre}-city`} className="h-9" value={sp.get("city") ?? ""} onChange={(e) => update({ city: e.target.value || undefined })}>
            <option value="">Any</option>{CITIES.map((c) => <option key={c}>{c}</option>)}
          </Select>
        </div>
        {field(pre, "priceMax", "Max starting price (₹)", { type: "number", min: 0, placeholder: "Any" })}
      </Group>
      <Group title="Data" defaultOpen={false}>
        <div>
          <Label htmlFor={`${pre}-origin`} className="mb-1 text-xs text-zinc-500">Origin</Label>
          <Select id={`${pre}-origin`} className="h-9" value={sp.get("origin") ?? ""} onChange={(e) => update({ origin: e.target.value || undefined })}>
            <option value="">Any</option><option value="synthetic">Synthetic</option><option value="public_api">Public source</option>
          </Select>
        </div>
        <Checkbox label={<span className="text-[13px]">Has contact email</span>} checked={sp.get("hasContact") === "1"} onChange={(e) => update({ hasContact: e.target.checked ? "1" : undefined })} />
      </Group>
    </div>
  );

  const from = total === 0 ? 0 : (page - 1) * 24 + 1;
  const to = (page - 1) * 24 + items.length;

  const sortSelect = (
    <Select aria-label="Sort" className="h-10 rounded-xl text-[13px]" value={sp.get("sort") ?? "followers"} onChange={(e) => update({ sort: e.target.value })}>
      <option value="followers">Most followers</option><option value="engagement">Highest engagement</option>
      <option value="price">Lowest price</option><option value="recent">Recently added</option>
    </Select>
  );
  const pill = "h-10 rounded-xl text-[13px]";

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_300px]">
      <Sheet open={sheet} onClose={() => setSheet(false)} title="All filters">
        {sheet && (
          <div className="-mt-2">
            {filterPanel("s")}
            <div className="sticky -bottom-5 -mx-5 -mb-5 flex gap-2 border-t border-zinc-200 bg-white px-5 py-3">
              <Button className="flex-1" onClick={() => setSheet(false)}>Show {fmtNum(total)} creators</Button>
              {active && <Button variant="secondary" onClick={() => { clearAll(); setSheet(false); }}>Clear</Button>}
            </div>
          </div>
        )}
      </Sheet>

      <div className="min-w-0 space-y-5">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <h1 className="font-display text-[2.6rem] font-extrabold leading-none sm:text-[3.5rem]">Discover<span className="text-lens-500">.</span></h1>
          <p className="text-sm text-zinc-500"><span className="font-display text-xl font-bold text-lens-500 tnum">{fmtNum(total)}</span> creators{sel.length > 0 && <> · <span className="text-zinc-950">{sel.length}</span> in your tray</>}</p>
        </header>

        <form
          role="search"
          onSubmit={(e) => { e.preventDefault(); const v = new FormData(e.currentTarget).get("q")?.toString().trim(); update({ q: v || undefined }); }}
          className="glass flex h-16 items-center gap-3 rounded-[22px] border pl-5 pr-2"
        >
          <Search className="size-5 shrink-0 text-lens-500" aria-hidden />
          <label htmlFor="discover-q" className="sr-only">Search by name or handle</label>
          <input id="discover-q" name="q" key={sp.get("q") ?? ""} defaultValue={sp.get("q") ?? ""} placeholder="Search by name or @handle" className="h-full min-w-0 flex-1 bg-transparent text-base placeholder:text-zinc-500 focus:outline-none" />
          <Link href="/app/ai" className="hidden items-center gap-1.5 rounded-full border border-zinc-200 px-3 py-1.5 text-xs text-zinc-600 transition-colors hover:text-zinc-950 sm:inline-flex"><Sparkles className="size-3.5 text-lens-500" />Ask in plain English</Link>
          <button className="h-12 rounded-2xl bg-zinc-950 px-5 text-sm font-semibold text-white transition-transform active:scale-95">Search</button>
        </form>

        <div className={cn("flex flex-wrap items-center gap-2 transition-opacity duration-200", pending && "opacity-60")}>
          <div className="w-[8.5rem]">
            <Select aria-label="Platform" className={pill} value={sp.get("platform") ?? ""} onChange={(e) => update({ platform: e.target.value || undefined })}>
              <option value="">All platforms</option>{PLATFORMS.map((p) => <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>)}
            </Select>
          </div>
          <div className="hidden w-[8rem] sm:block">
            <Select aria-label="City" className={pill} value={sp.get("city") ?? ""} onChange={(e) => update({ city: e.target.value || undefined })}>
              <option value="">Any city</option>{CITIES.map((c) => <option key={c}>{c}</option>)}
            </Select>
          </div>
          <button type="button" onClick={() => setSheet(true)} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-dashed border-zinc-300 px-3.5 text-[13px] text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950">
            <SlidersHorizontal className="size-4" />All filters{chips.length > 0 && <span className="tnum text-lens-500">({chips.length})</span>}
          </button>
          <div className="flex w-full min-w-0 items-center gap-2 sm:ml-auto sm:w-auto">
            <SavedViews pathname={pathname} currentQs={sp.toString()} suggestedName={chips.map((c) => c.label.replace(/[“”]/g, "")).slice(0, 3).join(", ") || "All creators"} />
            <a
              href={`/api/creators/export?${normalizeQs(sp.toString())}`}
              download
              title={total > 1000 ? "Exports the first 1,000 rows in the current sort" : "Download the current results as CSV"}
              className={buttonClasses("secondary", "sm", "h-10 rounded-xl")}
              onClick={() => toast.success(total > 1000 ? "Exporting the first 1,000 creators" : `Exporting ${fmtNum(total)} creators`)}
            >
              <Download className="size-4" /><span className="hidden sm:inline">Export</span>
            </a>
            <div className="min-w-0 flex-1 sm:w-[11rem] sm:flex-none">{sortSelect}</div>
            <div className="relative inline-flex rounded-xl border border-zinc-200 p-1">
              <span aria-hidden className="absolute left-1 top-1 size-8 rounded-lg bg-zinc-950 transition-transform duration-250 ease-[cubic-bezier(0.2,0.8,0.2,1)]" style={{ transform: view === "table" ? "translateX(32px)" : "none" }} />
              {([["grid", LayoutGrid], ["table", Rows3]] as const).map(([v, Icon]) => (
                <button key={v} aria-label={`${v === "grid" ? "Card" : "Table"} view`} aria-pressed={view === v} onClick={() => update({ view: v === "grid" ? undefined : v })}
                  className={cn("relative z-10 grid size-8 place-items-center rounded-lg transition-colors", view === v ? "text-white" : "text-zinc-500 hover:text-zinc-900")}><Icon className="size-4" /></button>
              ))}
            </div>
          </div>
        </div>

        {chips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[13px] text-zinc-500">Filtered by</span>
            {chips.map((c) => (
              <span key={c.key} className="chip-in inline-flex items-center gap-1 rounded-full bg-lens-500 py-1 pl-3 pr-1.5 text-[13px] font-semibold capitalize text-white">
                {c.label}
                <button type="button" aria-label={`Remove ${c.label}`} onClick={() => update(c.clear)} className="rounded-full p-0.5 opacity-70 transition-opacity hover:opacity-100"><X className="size-3.5" /></button>
              </span>
            ))}
            <button type="button" onClick={clearAll} className="px-1 text-[13px] text-zinc-500 hover:text-zinc-950 hover:underline">Clear all</button>
          </div>
        )}

        {barMounted && (
          <div role="region" aria-label="Selection" className={cn("fixed inset-x-4 bottom-5 z-40 mx-auto flex max-w-xl flex-wrap items-center gap-2 rounded-hero border border-zinc-300 bg-zinc-950 px-3 py-2.5 text-white shadow-pop lg:left-[76px] xl:hidden", sel.length > 0 ? "bar-up" : "bar-down")}>
            <span className="pl-1 text-sm font-semibold"><span className="tnum">{sel.length || lastCount}</span> in tray</span>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <AddToListButton creatorIds={sel} lists={lists} />
              {sel.length >= 2
                ? <ButtonLink variant="coral" size="sm" href={`/app/compare?ids=${sel.slice(0, 4).join(",")}`}><GitCompare className="size-4" />Compare{sel.length > 4 ? " (first 4)" : ""}</ButtonLink>
                : <Button variant="coral" size="sm" disabled title="Select at least 2 creators"><GitCompare className="size-4" />Compare</Button>}
              <Button variant="ghost" size="sm" className="text-white/70 hover:bg-black/10 hover:text-white" onClick={() => setSel([])}><X className="size-4" />Clear</Button>
            </div>
          </div>
        )}

        <div key={`${view}-${sp.toString()}`} className={cn("animate-fade-in transition-opacity duration-200", pending && "opacity-60")}>
        {items.length === 0 ? (
          <EmptyState art="search" title="No creators match these filters" body="Widen the follower range, lower the engagement floor, or drop a niche." action={active ? <Button variant="secondary" onClick={clearAll}>Clear filters</Button> : undefined} />
        ) : view === "grid" ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.map((c, i) => <CreatorGridCard key={c.id} index={i} c={c} selected={sel.includes(c.id)} onToggle={() => toggle(c.id)} />)}</div>
        ) : (
          <TableShell className="max-h-[calc(100dvh-13rem)] min-h-64">
            <table className="w-full min-w-[760px] text-left text-sm">
              <THead className={headCls}><tr>
                <TH className={cn(thCls, "w-9 pr-0")}><Checkbox aria-label="Select all" checked={allOn} onChange={() => setSel(allOn ? sel.filter((s) => !items.some((i) => i.id === s)) : [...new Set([...sel, ...items.map((i) => i.id)])])} /></TH>
                <TH className={thCls}>Creator</TH><TH className={thCls}>Niche</TH><TH className={thCls}>City</TH>
                <TH className={cn(thCls, "text-right")}>Followers</TH><TH className={cn(thCls, "text-right")}>ER</TH><TH className={cn(thCls, "text-right")}>Price</TH><TH className={thCls}>Data</TH>
              </tr></THead>
              <tbody>
                {items.map((c) => (
                  <TR key={c.id} aria-selected={sel.includes(c.id) || undefined}>
                    <TD className={cn(tdCls, "pr-0")}><Checkbox aria-label={`Select ${c.name}`} checked={sel.includes(c.id)} onChange={() => toggle(c.id)} /></TD>
                    <TD className={cn(tdCls, "max-w-[15rem]")}><CreatorIdentity c={c} href={`/app/creators/${c.id}`} /></TD>
                    <TD className={tdCls}><NicheCell niches={c.niches} /></TD>
                    <TD className={cn(tdCls, "whitespace-nowrap text-zinc-600")}>{c.city || "-"}</TD>
                    <TD className={cn(tdCls, "text-right font-mono tnum")}>{fmtCompact(c.followers)}</TD>
                    <TD className={cn(tdCls, "text-right font-mono tnum", c.engagementRate >= 4 && "text-lens-500")}>{c.engagementRate.toFixed(2)}%</TD>
                    <TD className={cn(tdCls, "whitespace-nowrap text-right font-mono tnum text-zinc-600")}>{priceShort(c)}</TD>
                    <TD className={tdCls}><OriginBadge origin={c.dataOrigin} /></TD>
                  </TR>
                ))}
              </tbody>
            </table>
          </TableShell>
        )}
        </div>
        {pages > 1 && <Pagination page={page} pages={pages} hrefFor={hrefFor} />}
        {total > 0 && <p className="text-center text-xs text-zinc-500 tnum">Showing {from}–{to} of {fmtNum(total)}</p>}
      </div>

      {/* Tray: what you've picked, ready to compare or save */}
      <aside aria-label="Your tray" className="hidden xl:block">
        <div className="sticky top-9 space-y-3">
          <h2 className="font-display text-xl font-extrabold">Your tray</h2>
          {sel.length === 0 ? (
            <p className="rounded-[20px] border border-dashed border-zinc-300 px-4 py-6 text-center text-[13px] text-zinc-500">Add creators to compare them side by side or save them as a list.</p>
          ) : (
            <ul className="space-y-2">
              {sel.slice(0, 6).map((id) => { const r = picked[id]; return (
                <li key={id} className="glass flex items-center gap-3 rounded-[18px] border p-2.5">
                  <Avatar name={r.name} src={r.avatarUrl} size={40} className="rounded-[13px]" />
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{r.name}</p><p className="text-xs text-zinc-500 tnum">{fmtCompact(r.followers)} · {r.engagementRate.toFixed(1)}%</p></div>
                  <button type="button" aria-label={`Remove ${r.name}`} onClick={() => toggle(id)} className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-950"><X className="size-4" /></button>
                </li>
              ); })}
              {sel.length > 6 && <li className="px-2 text-xs text-zinc-500">+{sel.length - 6} more</li>}
            </ul>
          )}
          {sel.length > 0 && sel.length < 4 && <p className="rounded-[18px] border border-dashed border-zinc-300 px-4 py-3 text-center text-xs text-zinc-500">Add up to {4 - sel.length} more to compare</p>}
          <div className="grid gap-2 pt-1">
            {sel.length >= 2
              ? <ButtonLink variant="coral" className="h-12 rounded-2xl" href={`/app/compare?ids=${sel.slice(0, 4).join(",")}`}><GitCompare className="size-4" />Compare {Math.min(sel.length, 4)}</ButtonLink>
              : <Button variant="coral" className="h-12 rounded-2xl" disabled title="Add at least 2 creators"><GitCompare className="size-4" />Compare</Button>}
            <div className="[&>button]:h-12 [&>button]:w-full [&>button]:rounded-2xl"><AddToListButton creatorIds={sel} lists={lists} size="md" label="Save as list" /></div>
            {sel.length > 0 && <button type="button" onClick={() => setSel([])} className="py-1 text-[13px] text-zinc-500 hover:text-zinc-950">Clear tray</button>}
          </div>
          <div className="rounded-[22px] bg-lens-500 p-4 text-white">
            <p className="font-display text-base font-extrabold">Tip</p>
            <p className="mt-1 text-[13px] leading-snug">Describe who you need in plain English on <Link href="/app/ai" className="font-semibold underline underline-offset-2">AI Search</Link>, and we turn it into filters you can edit.</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
