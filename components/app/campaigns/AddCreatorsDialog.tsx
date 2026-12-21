"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { Dialog } from "@/components/ui/overlay";
import { Avatar } from "@/components/ui/misc";
import { fmtCompact } from "@/lib/format";

type Hit = { id: string; name: string; handle: string; platform: string; followers: number; avatarUrl: string | null };

export function AddCreatorsDialog({ campaignId }: { campaignId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [sel, setSel] = useState<string[]>([]);

  async function search(v: string) {
    setQ(v);
    if (v.trim().length < 2) return setHits([]);
    const r = await fetch(`/api/creators?q=${encodeURIComponent(v.trim())}`);
    if (r.ok) setHits((await r.json()).items.slice(0, 12));
  }
  async function add() {
    const r = await fetch(`/api/campaigns/${campaignId}/creators`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ creatorIds: sel }) });
    const j = await r.json();
    if (!r.ok) return void toast.error(j.error ?? "Could not add creators");
    toast.success(`${j.added} creator${j.added === 1 ? "" : "s"} added`);
    setOpen(false); setSel([]); setHits([]); setQ("");
    router.refresh();
  }
  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}><Plus className="size-4" />Add creators</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Add creators" description="Search by name or handle.">
        <div className="space-y-3">
          <Input autoFocus placeholder="Search creators" value={q} onChange={(e) => search(e.target.value)} />
          <ul className="max-h-72 space-y-1 overflow-y-auto">
            {hits.map((h) => (
              <li key={h.id}>
                <label className="flex cursor-pointer items-center gap-3 rounded-control p-2 hover:bg-zinc-50">
                  <input type="checkbox" checked={sel.includes(h.id)} onChange={() => setSel((p) => (p.includes(h.id) ? p.filter((x) => x !== h.id) : [...p, h.id]))} />
                  <Avatar name={h.name} src={h.avatarUrl} size={28} />
                  <span className="flex-1 truncate text-sm">{h.name} <span className="text-zinc-500">@{h.handle}</span></span>
                  <span className="text-xs text-zinc-500 tnum">{fmtCompact(h.followers)}</span>
                </label>
              </li>
            ))}
          </ul>
          <div className="flex justify-end"><Button disabled={!sel.length} onClick={add}>Add {sel.length || ""} selected</Button></div>
        </div>
      </Dialog>
    </>
  );
}
