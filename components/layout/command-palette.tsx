"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { CornerDownLeft, Plus, Search } from "lucide-react";
import { Avatar } from "@/components/ui/misc";
import { useDialog } from "@/components/ui/overlay";
import { fmtCompact } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { LucideIcon } from "lucide-react";

export type PaletteNavItem = { href: string; label: string; icon: LucideIcon; key?: string };
type Creator = { id: string; name: string; handle: string; platform: string; followers: number; avatarUrl: string | null };
type Item = { id: string; group: string; label: string; hint?: string; icon?: LucideIcon; creator?: Creator; run: () => void };

const ACTIONS: { label: string; href: string; keywords: string }[] = [
  { label: "New campaign", href: "/app/campaigns/new", keywords: "create start brief" },
  { label: "New list", href: "/app/lists", keywords: "create shortlist" },
  { label: "Import creators", href: "/app/import", keywords: "csv upload" },
];

export function CommandPalette({ open, onClose, nav }: { open: boolean; onClose: () => void; nav: PaletteNavItem[] }) {
  const ref = useDialog(open, onClose);
  const router = useRouter();
  const [q, setQ] = useState("");
  const [found, setFound] = useState<{ term: string; items: Creator[] }>({ term: "", items: [] });
  const [active, setActive] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => { if (open) requestAnimationFrame(() => input.current?.focus()); }, [open]);

  const term = q.trim();
  const creators = term.length >= 2 && found.term === term ? found.items : [];
  const loading = term.length >= 2 && found.term !== term;
  useEffect(() => {
    if (term.length < 2) return;
    const ctl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/creators?q=${encodeURIComponent(term)}`, { signal: ctl.signal });
        const j = await r.json();
        setFound({ term, items: (j.items ?? []).slice(0, 6) });
      } catch { /* aborted */ }
    }, 160);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [term]);

  const go = (href: string) => { onClose(); router.push(href); };

  const items = useMemo<Item[]>(() => {
    const lc = term.toLowerCase();
    const match = (s: string) => !lc || s.toLowerCase().includes(lc);
    const out: Item[] = [];
    if (lc) out.push({ id: "search-all", group: "Search", label: `Search all creators for “${q.trim()}”`, icon: Search, run: () => go(`/app/discover?q=${encodeURIComponent(q.trim())}`) });
    creators.forEach((c) => out.push({ id: `c-${c.id}`, group: "Creators", label: c.name, hint: `@${c.handle} · ${fmtCompact(c.followers)}`, creator: c, run: () => go(`/app/creators/${c.id}`) }));
    nav.filter((n) => match(n.label)).forEach((n) => out.push({ id: `p-${n.href}`, group: "Go to", label: n.label, icon: n.icon, hint: n.key ? `G then ${n.key.toUpperCase()}` : undefined, run: () => go(n.href) }));
    ACTIONS.filter((a) => match(`${a.label} ${a.keywords}`)).forEach((a) => out.push({ id: `a-${a.href}`, group: "Actions", label: a.label, icon: Plus, run: () => go(a.href) }));
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, creators, nav, term]);

  useEffect(() => { list.current?.querySelector(`[data-idx="${active}"]`)?.scrollIntoView({ block: "nearest" }); }, [active]);

  function onKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a + 1) % Math.max(1, items.length)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a - 1 + items.length) % Math.max(1, items.length)); }
    else if (e.key === "Enter") { e.preventDefault(); items[active]?.run(); }
  }

  let lastGroup = "";
  return (
    <dialog
      ref={ref}
      aria-label="Command palette"
      onClick={(e) => e.target === ref.current && onClose()}
      className="ui-dialog mx-auto mt-[12vh] w-[calc(100%-1.5rem)] max-w-xl overflow-hidden rounded-hero border border-zinc-200 bg-white p-0 shadow-pop"
    >
      <div onKeyDown={onKey}>
        <div className="flex items-center gap-3 border-b border-zinc-100 px-4">
          <Search className="size-4 shrink-0 text-zinc-400" />
          <input
            ref={input}
            value={q}
            onChange={(e) => { setQ(e.target.value); setActive(0); }}
            role="combobox"
            aria-expanded
            aria-controls="cmdk-list"
            aria-activedescendant={items[active] ? `cmdk-${items[active].id}` : undefined}
            placeholder="Search creators, jump to a page, or run an action…"
            className="h-12 min-w-0 flex-1 bg-transparent text-[15px] placeholder:text-zinc-400 focus:outline-none focus-visible:outline-none"
          />
          {loading ? <span className="flex gap-0.5" aria-label="Searching">{[0, 1, 2].map((i) => <span key={i} className="think-dot size-1 rounded-full bg-zinc-400" style={{ animationDelay: `${i * 120}ms` }} />)}</span> : <span className="kbd">esc</span>}
        </div>
        <div ref={list} id="cmdk-list" role="listbox" className="thin-scroll max-h-[min(24rem,60dvh)] overflow-y-auto p-1.5">
          {items.length === 0 && <p className="px-3 py-8 text-center text-sm text-zinc-500">Nothing matches “{q}”.</p>}
          {items.map((it, i) => {
            const header = it.group !== lastGroup;
            lastGroup = it.group;
            const Icon = it.icon;
            return (
              <div key={it.id}>
                {header && <p className="label-mono px-2.5 pb-1 pt-2.5">{it.group}</p>}
                <div
                  id={`cmdk-${it.id}`}
                  data-idx={i}
                  role="option"
                  aria-selected={i === active}
                  onMouseMove={() => active !== i && setActive(i)}
                  onClick={it.run}
                  className={cn("flex cursor-pointer items-center gap-3 rounded-control px-2.5 py-2 text-sm transition-colors", i === active ? "bg-zinc-100 text-zinc-950" : "text-zinc-700")}
                >
                  {it.creator ? <Avatar name={it.creator.name} src={it.creator.avatarUrl} size={22} /> : Icon && <Icon className="size-4 shrink-0 text-zinc-500" strokeWidth={1.75} />}
                  <span className="min-w-0 flex-1 truncate">{it.label}</span>
                  {it.hint && <span className="shrink-0 font-mono text-xs text-zinc-500">{it.hint}</span>}
                  {i === active && <CornerDownLeft className="size-3.5 shrink-0 text-zinc-400" />}
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-3 border-t border-zinc-100 bg-zinc-50 px-4 py-2 text-xs text-zinc-500">
          <span className="flex items-center gap-1"><span className="kbd">↑</span><span className="kbd">↓</span>navigate</span>
          <span className="flex items-center gap-1"><span className="kbd">↵</span>open</span>
        </div>
      </div>
    </dialog>
  );
}
