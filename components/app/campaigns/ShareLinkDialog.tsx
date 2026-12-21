"use client";
import { useState } from "react";
import { Check, Copy, Link2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { Dialog } from "@/components/ui/overlay";

export function ShareLinkDialog({ campaignId, initialToken, initialPublic }: { campaignId: string; initialToken: string | null; initialPublic: boolean }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState({ token: initialToken, isPublic: initialPublic });
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const live = !!(state.token && state.isPublic);
  const url = live && typeof window !== "undefined" ? `${window.location.origin}/r/${state.token}` : "";

  async function act(action: "create" | "rotate" | "disable") {
    setBusy(true);
    try {
      const r = await fetch(`/api/campaigns/${campaignId}/report`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action }) });
      const j = await r.json();
      if (!r.ok) return void toast.error(j.error ?? "Something went wrong");
      setState(j);
      toast.success(action === "disable" ? "Sharing disabled" : action === "rotate" ? "New link created; the old one no longer works" : "Share link ready");
    } finally {
      setBusy(false);
    }
  }
  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true); setTimeout(() => setCopied(false), 1500);
  }
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        <Link2 className="size-4" />Share
        <span className={"size-1.5 rounded-full " + (live ? "bg-lens-500" : "bg-zinc-300")} aria-hidden />
        <span className="sr-only">{live ? "(link active)" : "(not shared)"}</span>
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Share report" description="A read-only page for your client. No sign-in needed.">
        <div className="space-y-4">
          {live ? (
            <>
              <div>
                <label htmlFor="share-url" className="label-mono mb-1.5 block uppercase">Public link</label>
                <div className="flex gap-2">
                  <Input id="share-url" readOnly value={url} className="font-mono text-xs" onFocus={(e) => e.currentTarget.select()} />
                  <Button variant="secondary" onClick={copy} aria-label="Copy link">{copied ? <Check className="size-4" /> : <Copy className="size-4" />}</Button>
                </div>
              </div>
              <ul className="space-y-1 text-[13px] text-zinc-500">
                <li>Anyone with this link can view the report.</li>
                <li>Search engines are told not to index it.</li>
                <li>Rotating the link makes the old one stop working immediately.</li>
              </ul>
              <div className="flex flex-wrap justify-between gap-2 border-t border-zinc-200 pt-4">
                <Button variant="secondary" disabled={busy} onClick={() => act("rotate")}><RefreshCw className={busy ? "spinner size-4" : "size-4"} />Rotate link</Button>
                <Button variant="ghost" className="text-danger hover:bg-coral-50" disabled={busy} onClick={() => act("disable")}>Disable sharing</Button>
              </div>
            </>
          ) : (
            <>
              <p className="text-[13px] text-zinc-500">Sharing is off. Creating a link makes this report readable by anyone who has it. You can rotate or disable it at any time.</p>
              <Button loading={busy} onClick={() => act("create")}>{busy ? "Creating" : "Create share link"}</Button>
            </>
          )}
        </div>
      </Dialog>
    </>
  );
}
