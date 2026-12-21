"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ListPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/overlay";
import { Input, Select, Label } from "@/components/ui/form";

export type ListOpt = { id: string; name: string };

export function AddToListButton({ creatorIds, lists, size = "sm", label = "Add to list" }: { creatorIds: string[]; lists: ListOpt[]; size?: "sm" | "md"; label?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState(lists[0]?.id ?? "__new");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    try {
      let res: Response;
      if (target === "__new") {
        if (!name.trim()) { toast.error("Name the new list"); return; }
        res = await fetch("/api/lists", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, creatorIds }) });
      } else {
        res = await fetch(`/api/lists/${target}/items`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ creatorIds }) });
      }
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "Failed");
      toast.success(target === "__new" ? "List created" : `Added ${j.added} creator${j.added === 1 ? "" : "s"}`);
      if (target === "__new") { setTarget(j.id ?? lists[0]?.id ?? "__new"); router.refresh(); }
      setOpen(false);
      setName("");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button variant="secondary" size={size} onClick={() => setOpen(true)} disabled={!creatorIds.length}><ListPlus className="size-4" />{label}</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Add to list" description={`${creatorIds.length} creator${creatorIds.length === 1 ? "" : "s"} selected`}>
        <div className="space-y-4">
          <div>
            <Label htmlFor="al-target">List</Label>
            <Select id="al-target" value={target} onChange={(e) => setTarget(e.target.value)}>
              {lists.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              <option value="__new">+ New list</option>
            </Select>
          </div>
          {target === "__new" && (
            <div><Label htmlFor="al-name">New list name</Label><Input id="al-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Diwali shortlist" /></div>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={submit} disabled={busy}>{busy ? "Saving..." : "Add"}</Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
