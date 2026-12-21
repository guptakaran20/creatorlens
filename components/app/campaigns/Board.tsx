"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { DndContext, DragOverlay, KeyboardSensor, PointerSensor, closestCorners, defaultDropAnimationSideEffects, useDroppable, useSensor, useSensors, type DragEndEvent, type DragOverEvent, type DragStartEvent } from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/misc";
import { fmtCompact, fmtRupees } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { CcDTO } from "./types";
import { AddCreatorsDialog } from "./AddCreatorsDialog";

export const COLUMNS = ["shortlisted", "contacted", "negotiating", "confirmed", "live", "completed", "declined"] as const;
type Fit = { score: number; source: "ai" | "heuristic" };

const PLAT: Record<string, string> = { instagram: "IG", youtube: "YT", tiktok: "TT" };
const fitColor = (n: number) => (n >= 75 ? "text-zinc-950" : n >= 55 ? "text-lens-600" : "text-zinc-400");

type CardProps = { cc: CcDTO; fit?: Fit; busy?: boolean; onScore?: () => void; overlay?: boolean };
const ccShown = (cc: CcDTO, fit?: Fit) => fit ?? (cc.fitScore != null ? { score: cc.fitScore, source: undefined } : null);

function CardFace({ cc, fit, busy, onScore, overlay }: CardProps) {
  const shown = ccShown(cc, fit);
  return (
    <div className={cn("group/card relative flex items-start gap-1 rounded-control border bg-white py-2.5 pl-1 pr-2.5", overlay ? "cursor-grabbing border-zinc-950 shadow-[0_18px_36px_-12px_rgb(0_0_0/0.35),0_2px_6px_rgb(0_0_0/0.12)]" : "border-zinc-200 shadow-[0_1px_1px_rgb(0_0_0/0.03)] transition-[border-color,box-shadow] duration-150 hover:border-zinc-400 hover:shadow-[0_4px_12px_-4px_rgb(0_0_0/0.12)]")}>
      <GripVertical aria-hidden className="mt-1 size-4 shrink-0 text-zinc-300 transition-colors group-hover/card:text-zinc-500" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <Avatar name={cc.creator.name} src={cc.creator.avatarUrl} size={26} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium leading-tight text-zinc-900">{cc.creator.name}</p>
            <p className="truncate text-xs text-zinc-500">@{cc.creator.handle}</p>
          </div>
          {shown ? (
            <span className={cn("font-mono text-sm font-medium tnum", fitColor(shown.score))} title={`Fit score ${Math.round(shown.score)} of 100${shown.source === "ai" ? " (AI)" : shown.source === "heuristic" ? " (rule-based)" : ""}`}>
              {Math.round(shown.score)}
            </span>
          ) : null}
        </div>
        <div className="mt-2 flex items-center justify-between gap-2 text-xs">
          <span className="font-mono tnum text-zinc-600">{cc.fee ? fmtRupees(cc.fee) : <span className="text-zinc-400">Fee TBD</span>}</span>
          <span className="flex items-center gap-2 text-zinc-500">
            <span className="font-mono tnum" title={cc.creator.platform}>{PLAT[cc.creator.platform] ?? "WEB"} {fmtCompact(cc.creator.followers)}</span>
            {!shown && onScore && (
              <button type="button" disabled={busy} onClick={onScore} onPointerDown={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 rounded-[4px] px-1 py-0.5 text-xs font-medium text-lens-600 transition-colors hover:bg-lens-50 disabled:opacity-50">
                <Sparkles className={cn("size-3", busy && "animate-pulse")} />{busy ? "Scoring" : "Score fit"}
              </button>
            )}
          </span>
        </div>
      </div>
    </div>
  );
}

function Card({ cc, campaignId, fit, onFit }: { cc: CcDTO; campaignId: string; fit?: Fit; onFit: (f: Fit) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: cc.id });
  const [busy, setBusy] = useState(false);
  async function score() {
    setBusy(true);
    const r = await fetch("/api/ai/fit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ creatorId: cc.creator.id, campaignId }) });
    const j = await r.json();
    setBusy(false);
    if (!r.ok) return void toast.error(j.error ?? "Could not score fit");
    onFit({ score: j.score, source: j.source });
    fetch(`/api/campaign-creators/${cc.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ fitScore: Math.round(j.score) }) });
  }
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      {...attributes}
      {...listeners}
      aria-label={`${cc.creator.name}, ${cc.status}. Press space to pick up, arrow keys to move.`}
      className={cn("cursor-grab touch-none select-none rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lens-500", isDragging && "opacity-30")}
    >
      <CardFace cc={cc} fit={fit} busy={busy} onScore={score} />
    </div>
  );
}

function Column({ id, items, campaignId, fits, setFit, highlight }: { id: string; items: CcDTO[]; campaignId: string; fits: Record<string, Fit>; setFit: (id: string, f: Fit) => void; highlight: boolean }) {
  const { setNodeRef } = useDroppable({ id });
  const total = items.reduce((s, c) => s + c.fee, 0);
  return (
    <div className={cn("flex w-[17rem] shrink-0 flex-col border-l border-zinc-200 px-3 transition-colors duration-150 first:border-l-0 first:pl-0", highlight && "bg-lens-50/70")}>
      <div className="flex items-baseline justify-between border-b border-zinc-200 pb-2 pt-1">
        <span className="flex items-center gap-1.5 text-[13px] font-semibold capitalize text-zinc-900"><span className={cn("size-1.5 rounded-full transition-colors", highlight ? "bg-lens-500" : "bg-zinc-300")} />{id}</span>
        <span className="font-mono text-xs tnum text-zinc-500" title={total ? `${fmtRupees(total)} in fees` : undefined}>{items.length}</span>
      </div>
      <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className="flex min-h-28 flex-1 flex-col gap-2 pb-3 pt-3">
          {items.map((cc) => <Card key={cc.id} cc={cc} campaignId={campaignId} fit={fits[cc.id]} onFit={(f) => setFit(cc.id, f)} />)}
          {items.length === 0 && <p className={cn("rounded-control border border-dashed px-3 py-4 text-center text-xs transition-colors", highlight ? "border-lens-300 text-lens-600" : "border-zinc-200 text-zinc-400")}>Drop here</p>}
        </div>
      </SortableContext>
    </div>
  );
}

export function Board({ campaignId, initial }: { campaignId: string; initial: CcDTO[] }) {
  const router = useRouter();
  const [cards, setCards] = useState(initial);
  const [seen, setSeen] = useState(initial);
  // Server data changed (creators added, moves saved): adopt it instead of keeping stale local state.
  if (seen !== initial) { setSeen(initial); setCards(initial); }
  const [fits, setFits] = useState<Record<string, Fit>>({});
  const [activeId, setActiveId] = useState<string | null>(null);
  const [overCol, setOverCol] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const activeCard = activeId ? cards.find((c) => c.id === activeId) : null;
  const col = (s: string, list = cards) => list.filter((c) => c.status === s).sort((a, b) => a.position - b.position);

  const colOf = (overId: string | number | undefined) => {
    if (overId == null) return null;
    const id = String(overId);
    return (COLUMNS as readonly string[]).includes(id) ? id : cards.find((c) => c.id === id)?.status ?? null;
  };
  const onDragStart = (e: DragStartEvent) => { setActiveId(String(e.active.id)); setOverCol(colOf(e.active.id)); };
  const onDragOver = (e: DragOverEvent) => setOverCol(colOf(e.over?.id));

  async function onDragEnd(e: DragEndEvent) {
    setActiveId(null); setOverCol(null);
    const { active, over } = e;
    if (!over) return;
    const activeId = String(active.id), overId = String(over.id);
    const moving = cards.find((c) => c.id === activeId);
    if (!moving) return;
    const overCard = cards.find((c) => c.id === overId);
    const target = overCard ? overCard.status : overId;
    if (!(COLUMNS as readonly string[]).includes(target)) return;
    const targetItems = col(target).filter((c) => c.id !== activeId);
    let index = overCard ? targetItems.findIndex((c) => c.id === overId) : targetItems.length;
    if (overCard && moving.status === target) {
      const same = col(target);
      const from = same.findIndex((c) => c.id === activeId), to = same.findIndex((c) => c.id === overId);
      if (from === to) return;
      index = to;
      const ordered = arrayMove(same, from, to);
      setCards((p) => p.map((c) => { const i = ordered.findIndex((o) => o.id === c.id); return i >= 0 ? { ...c, position: i } : c; }));
    } else {
      if (overCard && moving.status !== target) index = targetItems.findIndex((c) => c.id === overId);
      const next = [...targetItems]; next.splice(Math.max(0, index), 0, moving);
      setCards((p) => p.map((c) => {
        if (c.id === activeId) return { ...c, status: target, position: next.findIndex((n) => n.id === activeId) };
        const i = next.findIndex((n) => n.id === c.id);
        return i >= 0 && c.status === target ? { ...c, position: i } : c;
      }));
    }
    const r = await fetch(`/api/campaign-creators/${activeId}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ status: target, position: Math.max(0, index) }) });
    if (!r.ok) { toast.error("Could not save move"); setCards(initial); } else router.refresh();
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[13px] text-zinc-500">Drag by the handle, or focus a card, press space and use arrow keys. Moves save automatically.</p>
        <AddCreatorsDialog campaignId={campaignId} />
      </div>
      <DndContext id={`board-${campaignId}`} sensors={sensors} collisionDetection={closestCorners} onDragStart={onDragStart} onDragOver={onDragOver} onDragCancel={() => { setActiveId(null); setOverCol(null); }} onDragEnd={onDragEnd}>
        <div className="max-w-full overflow-x-auto rounded-card border border-zinc-200 bg-white px-4 pb-1 pt-3"><div className="flex w-max min-w-full">
          {COLUMNS.map((s) => <Column key={s} id={s} items={col(s)} campaignId={campaignId} fits={fits} setFit={(id, f) => setFits((p) => ({ ...p, [id]: f }))} highlight={overCol === s && !!activeId} />)}
        </div></div>
        <DragOverlay dropAnimation={{ duration: 220, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", sideEffects: defaultDropAnimationSideEffects({ styles: { active: { opacity: "0.3" } } }) }}>
          {activeCard ? <div style={{ transform: "rotate(2deg) scale(1.03)" }} className="w-[15.5rem] cursor-grabbing"><CardFace cc={activeCard} fit={fits[activeCard.id]} overlay /></div> : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
