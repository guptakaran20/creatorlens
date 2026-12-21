"use client";
import { useState } from "react";
import { Copy, Mail, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea, Label } from "@/components/ui/form";
import { AiBadge, StatusBadge } from "@/components/ui/badge";
import { Avatar, EmptyState } from "@/components/ui/misc";
import type { CcDTO } from "./types";

const TONES = ["professional", "friendly", "casual"];
type Draft = { subject: string; body: string; status: string; source?: "ai" | "heuristic" };

function Editor({ cc }: { cc: CcDTO }) {
  const [d, setD] = useState<Draft>({ subject: cc.outreach?.subject ?? "", body: cc.outreach?.body ?? "", status: cc.outreach?.status ?? "draft", source: cc.outreach ? (cc.outreach.aiGenerated ? "ai" : undefined) : undefined });
  const [tone, setTone] = useState("professional");
  const [busy, setBusy] = useState(false);

  const save = (next: Draft, aiGenerated?: boolean) =>
    fetch(`/api/campaign-creators/${cc.id}/outreach`, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ subject: next.subject, body: next.body, status: next.status, aiGenerated }) });

  async function generate() {
    setBusy(true);
    const r = await fetch("/api/ai/outreach", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ campaignCreatorId: cc.id, tone }) });
    const j = await r.json();
    setBusy(false);
    if (!r.ok) return void toast.error(j.error ?? "Could not generate draft");
    const next = { subject: j.subject, body: j.body, status: "draft", source: j.source as "ai" | "heuristic" };
    setD(next);
    await save(next, j.source === "ai");
  }
  async function setStatus(status: string, quiet = false) {
    const next = { ...d, status };
    setD(next);
    const r = await save(next);
    if (!quiet) { if (r.ok) toast.success(`Marked ${status}`); else toast.error("Could not save"); }
  }
  async function copy() {
    await navigator.clipboard.writeText(`Subject: ${d.subject}\n\n${d.body}`);
    toast.success("Copied to clipboard");
    if (d.status === "draft") setStatus("copied", true);
  }
  const mailto = `mailto:${cc.creator.contactEmail ?? ""}?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(d.body)}`;

  return (
    <div className="space-y-3 rounded-card border border-zinc-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2"><Avatar name={cc.creator.name} src={cc.creator.avatarUrl} size={32} />
          <div><p className="text-sm font-medium">{cc.creator.name}</p><p className="text-xs text-zinc-500">@{cc.creator.handle}{cc.creator.contactEmail ? <span className="font-mono"> · {cc.creator.contactEmail}</span> : null}</p></div></div>
        <div className="flex items-center gap-2">{d.source && <AiBadge source={d.source} />}<StatusBadge status={d.status} /></div>
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <div className="w-40"><Label>Tone</Label><Select value={tone} onChange={(e) => setTone(e.target.value)} aria-label="Tone">{TONES.map((t) => <option key={t} value={t}>{t}</option>)}</Select></div>
        <Button variant="secondary" onClick={generate} disabled={busy}><Sparkles className="size-4" />{busy ? "Generating..." : d.body ? "Regenerate" : "Generate"}</Button>
      </div>
      <Input placeholder="Subject" value={d.subject} onChange={(e) => setD({ ...d, subject: e.target.value })} onBlur={() => d.body && save(d)} />
      <Textarea rows={7} placeholder="Write the message, or press Generate for a first draft" value={d.body} onChange={(e) => setD({ ...d, body: e.target.value })} onBlur={() => d.body && save(d)} />
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="secondary" disabled={!d.body} onClick={copy}><Copy className="size-4" />Copy</Button>
        <a href={mailto} aria-disabled={!d.body} className={"inline-flex h-8 items-center gap-1.5 rounded-control border border-zinc-300 bg-white px-3 text-[13px] font-medium hover:border-zinc-400 hover:bg-zinc-50 " + (!d.body ? "pointer-events-none opacity-50" : "")}><Mail className="size-4" />Open in email</a>
        <div className="ml-auto w-36"><Select value={d.status} disabled={!d.body} onChange={(e) => setStatus(e.target.value)} aria-label="Message status (draft, copied, sent, replied)">
          {["draft", "copied", "sent", "replied"].map((s) => <option key={s} value={s}>{s}</option>)}</Select></div>
      </div>
      {!cc.creator.contactEmail && <p className="text-xs text-zinc-500">No contact email on file, so Open in email will start a draft with no recipient.</p>}
    </div>
  );
}

export function OutreachTab({ creators }: { creators: CcDTO[] }) {
  const list = creators.filter((c) => c.status !== "declined");
  if (!list.length) return <EmptyState art="campaign" title="No creators to contact" body="Add creators on the Board tab, then draft a message for each one here." />;
  return <div className="grid gap-4 lg:grid-cols-2">{list.map((c) => <Editor key={c.id} cc={c} />)}</div>;
}
