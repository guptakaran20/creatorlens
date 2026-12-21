"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AiBadge } from "@/components/ui/badge";

export function TagButton({ ids }: { ids: string[] }) {
  const [busy, setBusy] = useState(false);
  const [source, setSource] = useState<"ai" | "heuristic" | null>(null);
  async function run() {
    setBusy(true);
    try {
      let n = 0, anyAi = false;
      for (let i = 0; i < ids.length; i += 100) {
        const res = await fetch("/api/ai/tag", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ creatorIds: ids.slice(i, i + 100) }) });
        if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "Tagging failed");
        const j = (await res.json()) as { tags: Record<string, { source: "ai" | "heuristic" }> };
        n += Object.keys(j.tags).length;
        anyAi ||= Object.values(j.tags).some((t) => t.source === "ai");
      }
      setSource(anyAi ? "ai" : "heuristic");
      toast.success(`Tagged ${n} creators`);
    } catch (e) { toast.error(e instanceof Error ? e.message : "Tagging failed"); }
    setBusy(false);
  }
  return (
    <div className="flex items-center gap-3">
      <Button variant="secondary" onClick={run} disabled={busy || !ids.length}><Sparkles className="size-4" />{busy ? "Tagging..." : `Run AI tagging (${ids.length})`}</Button>
      {source && <AiBadge source={source} />}
    </div>
  );
}
