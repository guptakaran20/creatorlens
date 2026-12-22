"use client";
import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Bookmark, BookmarkPlus, Check, Trash2 } from "lucide-react";
import { Button, buttonClasses } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/form";
import { Dialog, DropdownMenu, MenuItem } from "@/components/ui/overlay";
import { cn } from "@/lib/cn";

/** Saved Discover filter sets. Kept in this browser (localStorage), so no account data is involved. */
type View = { id: string; name: string; qs: string };
const KEY = "cl:discover-views";
const EVENT = "cl:views-changed";

function read(): View[] {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(v) ? v : []; } catch { return []; }
}
function write(v: View[]) {
  localStorage.setItem(KEY, JSON.stringify(v.slice(0, 20)));
  window.dispatchEvent(new Event(EVENT));
}
// Snapshot must be referentially stable between changes for useSyncExternalStore.
let cache: { raw: string | null; views: View[] } = { raw: null, views: [] };
function snapshot() {
  const raw = localStorage.getItem(KEY);
  if (raw !== cache.raw) cache = { raw, views: read() };
  return cache.views;
}
const EMPTY: View[] = [];
function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener(EVENT, cb); window.removeEventListener("storage", cb); };
}

/** Filter params only: page and view toggles are not part of a saved search. */
export function normalizeQs(qs: string) {
  const p = new URLSearchParams(qs);
  p.delete("page");
  p.delete("view");
  p.sort();
  return p.toString();
}

export function SavedViews({ pathname, currentQs, suggestedName }: { pathname: string; currentQs: string; suggestedName: string }) {
  const router = useRouter();
  const views = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const cur = normalizeQs(currentQs);
  const activeView = views.find((v) => v.qs === cur);

  function save(e: React.FormEvent) {
    e.preventDefault();
    const n = name.trim();
    if (!n) return;
    write([{ id: crypto.randomUUID(), name: n, qs: cur }, ...views.filter((v) => v.qs !== cur)]);
    setOpen(false);
    toast.success(`Saved view “${n}”`);
  }

  return (
    <>
      <DropdownMenu
        label="Saved views"
        align="right"
        trigger={
          <span className={cn(buttonClasses("secondary", "sm"), "pointer-events-none max-w-[11rem]")}>
            <Bookmark className={cn("size-4", activeView && "fill-zinc-900")} />
            <span className="truncate">{activeView ? activeView.name : "Views"}</span>
            {views.length > 0 && !activeView && <span className="font-mono text-[11px] tnum text-zinc-400">{views.length}</span>}
          </span>
        }
      >
        <p className="label-mono px-3 pb-1 pt-2">Saved views</p>
        {views.length === 0 && <p className="max-w-60 px-3 pb-2 text-xs leading-relaxed text-zinc-500">Save a filter set to come back to it in one click. Views stay in this browser.</p>}
        {views.map((v) => (
          <div key={v.id} className="group/v flex items-center">
            <MenuItem className="min-w-0 flex-1" onClick={() => router.push(v.qs ? `${pathname}?${v.qs}` : pathname)}>
              <span className="grid size-4 shrink-0 place-items-center">{v.id === activeView?.id && <Check className="size-3.5 text-lens-600" />}</span>
              <span className="truncate">{v.name}</span>
            </MenuItem>
            <button
              type="button"
              aria-label={`Delete view ${v.name}`}
              onClick={(e) => { e.stopPropagation(); write(views.filter((x) => x.id !== v.id)); }}
              className="mr-1 rounded-md p-1.5 text-zinc-400 opacity-0 transition-[opacity,color,background-color] hover:bg-zinc-100 hover:text-zinc-900 focus-visible:opacity-100 group-hover/v:opacity-100"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        ))}
        <div className="my-1 h-px bg-zinc-100" />
        <MenuItem onClick={() => { setName(suggestedName); setOpen(true); }} disabled={!!activeView} className="disabled:opacity-50">
          <BookmarkPlus className="size-4" />{activeView ? "Current filters are saved" : "Save current filters…"}
        </MenuItem>
      </DropdownMenu>

      <Dialog open={open} onClose={() => setOpen(false)} title="Save view" description="Name this filter set. It will appear under Views on this browser.">
        <form onSubmit={save} className="space-y-4">
          <div>
            <Label htmlFor="view-name" className="mb-1.5">Name</Label>
            <Input id="view-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoFocus placeholder="e.g. Pune beauty, under 1L" />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={!name.trim()}>Save view</Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
