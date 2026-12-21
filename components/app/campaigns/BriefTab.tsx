"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/form";
import type { CampaignDTO } from "./types";

export function BriefTab({ c }: { c: CampaignDTO }) {
  const router = useRouter();
  const [v, setV] = useState({ name: c.name, brief: c.brief, goal: c.goal, budget: c.budget, status: c.status });
  const [busy, setBusy] = useState(false);
  async function save() {
    setBusy(true);
    const r = await fetch(`/api/campaigns/${c.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(v) });
    setBusy(false);
    if (!r.ok) return void toast.error((await r.json()).error ?? "Could not save");
    toast.success("Brief saved"); router.refresh();
  }
  const list = (v: string) => v.split(",").filter(Boolean).join(", ") || "Any";
  return (
    <div className="max-w-2xl space-y-5 rounded-card border border-zinc-200 bg-white p-5 sm:p-6">
      <div><Label htmlFor="n">Name</Label><Input id="n" value={v.name} aria-invalid={!v.name.trim()} onChange={(e) => setV({ ...v, name: e.target.value })} />
        {!v.name.trim() && <p role="alert" className="mt-1.5 text-xs font-medium text-danger">A campaign needs a name.</p>}</div>
      <div><Label htmlFor="b">Brief</Label><Textarea id="b" rows={7} value={v.brief} onChange={(e) => setV({ ...v, brief: e.target.value })} />
        <p className="mt-1.5 text-xs text-zinc-500">Used as context when AI drafts outreach and scores fit.</p></div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div><Label htmlFor="g">Goal</Label><Select id="g" value={v.goal} onChange={(e) => setV({ ...v, goal: e.target.value })}><option value="awareness">Awareness</option><option value="consideration">Consideration</option><option value="conversion">Conversion</option></Select></div>
        <div><Label htmlFor="bu">Budget (₹)</Label><Input id="bu" type="number" min={0} value={v.budget} className="font-mono tnum" onChange={(e) => setV({ ...v, budget: Math.max(0, Number(e.target.value)) })} /></div>
        <div><Label htmlFor="s">Status</Label><Select id="s" value={v.status} onChange={(e) => setV({ ...v, status: e.target.value })}><option value="draft">Draft</option><option value="active">Active</option><option value="done">Done</option></Select></div>
      </div>
      <dl className="grid gap-3 border-t border-zinc-200 pt-4 text-[13px] sm:grid-cols-2">
        <div><dt className="label-mono">Target niches</dt><dd className="mt-0.5 capitalize text-zinc-700">{list(c.niches)}</dd></div>
        <div><dt className="label-mono">Target cities</dt><dd className="mt-0.5 text-zinc-700">{list(c.targetCities)}</dd></div>
      </dl>
      <div className="flex justify-end"><Button onClick={save} disabled={busy || !v.name.trim()}>{busy ? "Saving…" : "Save brief"}</Button></div>
    </div>
  );
}
