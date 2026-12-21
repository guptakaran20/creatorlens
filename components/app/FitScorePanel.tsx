"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/form";
import { AiBadge, Badge } from "@/components/ui/badge";
import { ScoreRing } from "@/components/ui/misc";

type Fit = { score: number; verdict: "strong" | "good" | "weak"; reasons: string[]; risks: string[]; suggestedDeliverables: string[]; source: "ai" | "heuristic"; capReached?: boolean };
type Camp = { id: string; name: string };

export default function FitScorePanel({ creatorId }: { creatorId: string }) {
  const [campaigns, setCampaigns] = useState<Camp[] | null>(null);
  const [campaignId, setCampaignId] = useState("");
  const [fit, setFit] = useState<Fit | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/campaigns").then((r) => r.json()).then((j) => {
      const items: Camp[] = j.items ?? [];
      setCampaigns(items);
      if (items[0]) setCampaignId(items[0].id);
    }).catch(() => setCampaigns([]));
  }, []);

  async function score() {
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/ai/fit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ creatorId, campaignId }) });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "Scoring failed");
      setFit(j);
    } catch (e) { setError(e instanceof Error ? e.message : "Scoring failed"); }
    setBusy(false);
  }

  const verdictTone = fit?.verdict === "strong" ? "success" : fit?.verdict === "good" ? "warning" : "danger";
  return (
    <Card data-slot="fit-score-panel" data-creator-id={creatorId}>
      <CardHeader><CardTitle className="flex items-center gap-2"><Sparkles className="size-4 text-lens-500" />Campaign fit</CardTitle><span className="label-mono">Score vs a brief</span></CardHeader>
      <CardBody className="space-y-4">
        {campaigns === null ? (
          <p className="text-sm text-zinc-500">Loading campaigns...</p>
        ) : campaigns.length === 0 ? (
          <p className="text-sm text-zinc-500">Create a campaign first to score fit. <Link href="/app/campaigns/new" className="text-zinc-900 underline underline-offset-2">New campaign</Link></p>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <Select aria-label="Campaign" value={campaignId} onChange={(e) => { setCampaignId(e.target.value); setFit(null); }} className="max-w-xs">
              {campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
            <Button onClick={score} disabled={busy || !campaignId}>{busy ? "Scoring..." : "Score fit"}</Button>
          </div>
        )}
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        {fit && (
          <div className="space-y-3" aria-live="polite">
            <div className="flex items-center gap-4">
              <ScoreRing score={fit.score} label="Fit score" />
              <div className="space-y-1">
                <div className="flex items-center gap-2"><Badge tone={verdictTone} className="capitalize">{fit.verdict} fit</Badge><AiBadge source={fit.source} /></div>
                {fit.capReached && <p className="text-xs text-zinc-500">Daily AI cap reached; rule-based result shown.</p>}
              </div>
            </div>
            <Section title="Why it fits" items={fit.reasons} />
            {fit.risks.length > 0 && <Section title="Risks" items={fit.risks} />}
            <Section title="Suggested deliverables" items={fit.suggestedDeliverables} />
          </div>
        )}
      </CardBody>
    </Card>
  );
}

function Section({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h4 className="label-mono">{title}</h4>
      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm text-zinc-700 marker:text-zinc-400">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>
    </div>
  );
}
