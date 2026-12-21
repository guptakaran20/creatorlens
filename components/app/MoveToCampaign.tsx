"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { Megaphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/overlay";
import { Label, Select } from "@/components/ui/form";

export function MoveToCampaign({ creatorIds, campaigns }: { creatorIds: string[]; campaigns: { id: string; name: string }[] }) {
  const { id } = useParams<{ id: string }>();
  const [open, setOpen] = useState(false);
  const [cid, setCid] = useState(campaigns[0]?.id ?? "");
  async function go() {
    const r = await fetch(`/api/lists/${id}/move`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ campaignId: cid }) });
    const j = await r.json();
    if (!r.ok) return toast.error(j.error ?? "Failed");
    toast.success(`Added ${j.added} to campaign${j.skipped ? `, ${j.skipped} already there` : ""}`);
    setOpen(false);
  }
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)} disabled={!creatorIds.length || !campaigns.length} title={campaigns.length ? undefined : "Create a campaign first"}><Megaphone className="size-4" />Move to campaign</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Move to campaign" description="Creators are shortlisted on the campaign board.">
        <div className="space-y-4">
          <div><Label htmlFor="mc">Campaign</Label><Select id="mc" value={cid} onChange={(e) => setCid(e.target.value)}>{campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></div>
          <div className="flex justify-end gap-2"><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={go}>Add {creatorIds.length}</Button></div>
        </div>
      </Dialog>
    </>
  );
}
