"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { Dialog } from "@/components/ui/overlay";

async function call(url: string, method: string, body?: unknown) {
  const r = await fetch(url, { method, headers: { "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error ?? "Request failed");
  return j;
}

export function NewListButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  async function go() {
    try { const l = await call("/api/lists", "POST", { name }); setOpen(false); setName(""); router.push(`/app/lists/${l.id}`); }
    catch (e) { toast.error((e as Error).message); }
  }
  return (
    <>
      <Button onClick={() => setOpen(true)}><Plus className="size-4" />New list</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="New list">
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); go(); }}>
          <Input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="List name" aria-label="List name" />
          <div className="flex justify-end gap-2"><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" disabled={!name.trim()}>Create</Button></div>
        </form>
      </Dialog>
    </>
  );
}

export function DeleteListButton({ id, redirect }: { id: string; redirect?: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  async function go() {
    try { await call(`/api/lists/${id}`, "DELETE"); toast.success("List deleted"); setOpen(false); if (redirect) router.push("/app/lists"); else router.refresh(); }
    catch (e) { toast.error((e as Error).message); }
  }
  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)} aria-label="Delete list"><Trash2 className="size-4" />Delete</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Delete this list?" description="Creators stay in the index; only the list is removed.">
        <div className="flex justify-end gap-2"><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button variant="danger" onClick={go}>Delete</Button></div>
      </Dialog>
    </>
  );
}

export function RenameList({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [v, setV] = useState(name);
  async function save() {
    if (!v.trim() || v === name) return setV(name);
    try { await call(`/api/lists/${id}`, "PATCH", { name: v }); router.refresh(); } catch (e) { toast.error((e as Error).message); setV(name); }
  }
  return <input value={v} onChange={(e) => setV(e.target.value)} onBlur={save} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} aria-label="List name" className="-mx-2 w-full rounded-md bg-transparent px-2 text-xl font-semibold hover:bg-zinc-100 focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/15 sm:text-2xl" />;
}

export function ItemNote({ listId, creatorId, note }: { listId: string; creatorId: string; note: string }) {
  const [v, setV] = useState(note);
  return (
    <input value={v} placeholder="Add note" aria-label="Note" onChange={(e) => setV(e.target.value)}
      onBlur={() => v !== note && call(`/api/lists/${listId}/items`, "PATCH", { creatorId, note: v }).catch((e) => toast.error(e.message))}
      className="h-8 w-full min-w-40 rounded-md border border-transparent bg-transparent px-2 text-sm hover:border-zinc-200 focus:border-zinc-900 focus:bg-white focus:outline-none" />
  );
}

export function RemoveItem({ listId, creatorId }: { listId: string; creatorId: string }) {
  const router = useRouter();
  return (
    <Button variant="ghost" size="sm" aria-label="Remove from list" onClick={async () => { try { await call(`/api/lists/${listId}/items`, "DELETE", { creatorId }); router.refresh(); } catch (e) { toast.error((e as Error).message); } }}>
      <Trash2 className="size-4" />
    </Button>
  );
}
