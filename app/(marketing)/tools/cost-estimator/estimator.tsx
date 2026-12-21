"use client";
import { useState } from "react";
import { Label, Select } from "@/components/ui/form";
import { estimateBudget, type FeePlatform } from "@/lib/calc/cost";
import { TIERS, type Tier } from "@/lib/calc/reach";
import { formatINR, formatINRCompact } from "@/lib/calc/format";
import { BenchmarkScale, NumberField, ResultHead, StatList, ToolLayout, toNum } from "../_components/tool-ui";

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export function CostEstimator() {
  const [platform, setPlatform] = useState<FeePlatform>("instagram");
  const [tier, setTier] = useState<Tier>("micro");
  const [creators, setCreators] = useState("8");
  const [deliv, setDeliv] = useState("1");
  const [budget, setBudget] = useState("");
  const n = clamp(Math.floor(toNum(creators)) || 1, 1, 500);
  const d = clamp(Math.floor(toNum(deliv)) || 1, 1, 50);
  const e = estimateBudget(platform, tier, n, d);
  const b = toNum(budget);
  const max = Math.max(e.high * 1.6, b * 1.1);
  const t = TIERS.find((x) => x.id === tier)!;
  return (
    <ToolLayout
      inputs={
        <>
          <div><Label htmlFor="p">Platform</Label>
            <Select id="p" value={platform} onChange={(ev) => setPlatform(ev.target.value as FeePlatform)}>
              <option value="instagram">Instagram (Reels and posts)</option>
              <option value="youtube">YouTube (integrated video)</option>
            </Select></div>
          <div><Label htmlFor="t">Creator tier</Label>
            <Select id="t" value={tier} onChange={(ev) => setTier(ev.target.value as Tier)}>
              {TIERS.map((x) => <option key={x.id} value={x.id}>{x.label} ({x.range})</option>)}
            </Select></div>
          <div className="grid grid-cols-2 gap-3">
            <NumberField id="n" label="Creators" value={creators} onChange={setCreators} />
            <NumberField id="d" label="Posts per creator" value={deliv} onChange={setDeliv} />
          </div>
          <NumberField id="b" label="Your budget (optional)" prefix="₹" value={budget} onChange={setBudget} placeholder="e.g. 400000" hint="Enter one to see where it falls against the estimate." />
        </>
      }
      result={
        <>
          <ResultHead
            label="Estimated budget"
            value={<>{formatINRCompact(e.low)} <span className="text-zinc-300">to</span> {formatINRCompact(e.high)}</>}
            sub={<>{formatINR(e.perLow)} to {formatINR(e.perHigh)} per post across {e.units} post{e.units > 1 ? "s" : ""} ({t.label.toLowerCase()}, {platform === "youtube" ? "YouTube" : "Instagram"}).</>}
          />
          <BenchmarkScale
            title="Your budget against the estimate"
            max={max}
            value={b > 0 ? b : null}
            valueLabel={formatINRCompact(b)}
            bands={[
              { label: "Thin", from: 0, to: e.low, display: `under ${formatINRCompact(e.low)}` },
              { label: "Workable", from: e.low, to: e.high, display: `${formatINRCompact(e.low)} to ${formatINRCompact(e.high)}` },
              { label: "Generous", from: e.high, to: max, display: `over ${formatINRCompact(e.high)}` },
            ]}
            note={b > 0 ? undefined : "Add a budget on the left to place it on this scale."}
          />
          <StatList items={[
            { label: "Mid-point", value: formatINRCompact((e.low + e.high) / 2) },
            { label: "Per post, mid-point", value: formatINRCompact((e.perLow + e.perHigh) / 2) },
            { label: "Posts in total", value: e.units },
          ]} />
          <p className="mt-4 text-xs text-zinc-500">Rough guide. Fees move with niche, usage rights, exclusivity and negotiation.</p>
        </>
      }
    />
  );
}
