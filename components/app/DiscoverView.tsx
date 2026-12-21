"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { ChevronDown, GitCompare, LayoutGrid, Rows3, SlidersHorizontal, X } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Checkbox, Input, Label, Select } from "@/components/ui/form";
import { EmptyState } from "@/components/ui/misc";
import { Sheet } from "@/components/ui/overlay";
import { Pagination, TD, TH, THead, TR } from "@/components/ui/table";
import { CITIES, NICHES, PLATFORMS, fmtCompact, fmtNum, fmtRupees } from "@/lib/format";
import { cn } from "@/lib/cn";
import { AddToListButton, type ListOpt } from "./AddToList";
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
  const [sel, setSel] = useState<string[]>([]);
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
  const view = sp.get("view") === "grid" ? "grid" : "table";
  const niches = (sp.get("niches") ?? "").split(",").filter(Boolean);

  function update(patch: Record<string, string | undefined>) {
    const p = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) { if (v) p.set(k, v); else p.delete(k); }
    if (!("page" in patch)) p.delete("page");
    const qs = p.toString();
    start(() => router.push(qs ? `${pathname}?${qs}` : pathname));
  }
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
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

  return (
    <div className="grid gap-5 lg:grid-cols-[232px_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <div className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-card border border-zinc-200 bg-white px-4 py-3">
          <div className="mb-1 flex items-center justify-between">
            <h2 className="label-mono">Filters</h2>
            {active && <button onClick={clearAll} className="text-xs text-lens-600 hover:underline">Clear filters</button>}
          </div>
          {filterPanel("d")}
        </div>
      </aside>
      <Sheet open={sheet} onClose={() => setSheet(false)} title="Filters">
        {sheet && (
          <div className="-mt-2">
            {filterPanel("s")}
            <div className="sticky bottom-0 -mx-5 -mb-5 flex gap-2 border-t border-zinc-200 bg-white px-5 py-3">
              <Button className="flex-1" onClick={() => setSheet(false)}>Show {fmtNum(total)} creators</Button>
              {active && <Button variant="secondary" onClick={() => { clearAll(); setSheet(false); }}>Clear</Button>}
            </div>
          </div>
        )}
      </Sheet>

      <div className={cn("min-w-0 space-y-3 transition-opacity duration-200", pending && "opacity-60")}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-zinc-500">
            <span className="font-mono font-medium tnum text-zinc-900">{fmtNum(total)}</span> creators
            {total > 0 && <span className="hidden font-mono text-xs tnum sm:inline"> · {from}–{to}</span>}
          </p>
          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-2 sm:flex-none sm:flex-nowrap">
            <Button variant="secondary" size="sm" className="lg:hidden" onClick={() => setSheet(true)}>
              <SlidersHorizontal className="size-4" />Filters{chips.length > 0 && <span className="font-mono tnum">({chips.length})</span>}
            </Button>
            <div className="min-w-[9.5rem] flex-1 sm:w-44 sm:flex-none">
              <Select aria-label="Sort" className="h-8 text-[13px]" value={sp.get("sort") ?? "followers"} onChange={(e) => update({ sort: e.target.value })}>
                <option value="followers">Most followers</option><option value="engagement">Highest engagement</option>
                <option value="price">Lowest price</option><option value="recent">Recently added</option>
              </Select>
            </div>
            <div className="relative inline-flex rounded-control border border-zinc-200 bg-white p-0.5">
              <span aria-hidden className="absolute left-0.5 top-0.5 size-7 rounded-[4px] bg-zinc-950 transition-transform duration-250 ease-[cubic-bezier(0.2,0.8,0.2,1)]" style={{ transform: view === "grid" ? "translateX(28px)" : "none" }} />
              {([["table", Rows3], ["grid", LayoutGrid]] as const).map(([v, Icon]) => (
                <button key={v} aria-label={`${v} view`} aria-pressed={view === v} onClick={() => update({ view: v === "table" ? undefined : v })}
                  className={cn("relative z-10 grid size-7 place-items-center rounded-[4px] transition-colors", view === v ? "text-white" : "text-zinc-500 hover:text-zinc-900")}><Icon className="size-3.5" /></button>
              ))}
            </div>
          </div>
        </div>

        {chips.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {chips.map((c) => (
              <span key={c.key} className="chip-in inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white py-0.5 pl-2.5 pr-1 text-xs capitalize text-zinc-700 shadow-[0_1px_1px_rgb(0_0_0/0.03)]">
                {c.label}
                <button type="button" aria-label={`Remove ${c.label}`} onClick={() => update(c.clear)} className="rounded-full p-0.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900"><X className="size-3" /></button>
              </span>
            ))}
            <button type="button" onClick={clearAll} className="px-1 text-xs text-lens-600 hover:underline">Clear filters</button>
          </div>
        )}

        {barMounted && (
          <div role="region" aria-label="Selection" className={cn("fixed inset-x-4 bottom-5 z-40 mx-auto flex max-w-xl flex-wrap items-center gap-2 rounded-hero border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-white shadow-pop lg:left-60", sel.length > 0 ? "bar-up" : "bar-down")}>
            <span className="pl-1 text-sm font-medium"><span className="font-mono tnum">{sel.length || lastCount}</span> selected</span>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <AddToListButton creatorIds={sel} lists={lists} />
              {sel.length >= 2
                ? <ButtonLink variant="light" size="sm" href={`/app/compare?ids=${sel.slice(0, 4).join(",")}`}><GitCompare className="size-4" />Compare{sel.length > 4 ? " (first 4)" : ""}</ButtonLink>
                : <Button variant="light" size="sm" disabled title="Select at least 2 creators"><GitCompare className="size-4" />Compare</Button>}
              <Button variant="ghost" size="sm" className="text-zinc-300 hover:bg-white/10 hover:text-white" onClick={() => setSel([])}><X className="size-4" />Clear</Button>
            </div>
          </div>
        )}

        <div key={`${view}-${sp.toString()}`} className="animate-fade-in">
        {items.length === 0 ? (
          <EmptyState art="search" title="No creators match these filters" body="Widen the follower range, lower the engagement floor, or drop a niche." action={active ? <Button variant="secondary" onClick={clearAll}>Clear filters</Button> : undefined} />
        ) : view === "grid" ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{items.map((c, i) => <CreatorGridCard key={c.id} index={i} c={c} selected={sel.includes(c.id)} onToggle={() => toggle(c.id)} />)}</div>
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
                    <TD className={cn(tdCls, "text-right font-mono tnum")}>{c.engagementRate.toFixed(2)}%</TD>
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
      </div>
    </div>
  );
}
