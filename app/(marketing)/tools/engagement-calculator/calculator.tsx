"use client";
import { useState } from "react";
import { engagementRate, erVerdict } from "@/lib/calc/engagement";
import { TIERS } from "@/lib/calc/reach";
import { formatCompact } from "@/lib/calc/format";
import { BenchmarkScale, NumberField, ResultHead, StatList, ToolLayout, toNum } from "../_components/tool-ui";

const verdictText = {
  below: "Below the typical range for this size",
  typical: "Inside the typical range for this size",
  above: "Above the typical range for this size",
};

export function EngagementCalculator() {
  const [f, setF] = useState("48000");
  const [l, setL] = useState("2100");
  const [c, setC] = useState("140");
  const [s, setS] = useState("60");
  const followers = toNum(f);
  const er = engagementRate(followers, toNum(l), toNum(c), toNum(s));
  const { tier, band, verdict } = erVerdict(er, followers);
  const t = TIERS.find((x) => x.id === tier)!;
  const max = band[1] * 2;
  return (
    <ToolLayout
      inputs={
        <>
          <NumberField id="f" label="Followers" value={f} onChange={setF} />
          <div className="grid grid-cols-3 gap-3">
            <NumberField id="l" label="Avg likes" value={l} onChange={setL} />
            <NumberField id="c" label="Avg comments" value={c} onChange={setC} />
            <NumberField id="s" label="Avg shares" value={s} onChange={setS} />
          </div>
          <p className="border-t border-zinc-200 pt-4 text-xs leading-relaxed text-zinc-500">Use averages from the last 10 to 12 posts. Leave shares at 0 if the creator can&apos;t share the number.</p>
        </>
      }
      result={
        <>
          <ResultHead label="Engagement rate" value={`${er.toFixed(2)}%`} sub={followers > 0 ? <>{verdictText[verdict]} <span className="whitespace-nowrap text-zinc-500">({t.label}, {t.range})</span></> : "Enter followers to see a result."} />
          <BenchmarkScale
            title={`Benchmark, ${t.label.toLowerCase()} creators`}
            max={max}
            value={followers > 0 ? er : null}
            valueLabel={`${er.toFixed(2)}%`}
            bands={[
              { label: "Low", from: 0, to: band[0], display: `under ${band[0]}%` },
              { label: "Typical", from: band[0], to: band[1], display: `${band[0]}% to ${band[1]}%` },
              { label: "High", from: band[1], to: max, display: `over ${band[1]}%` },
            ]}
            note="Rough guide for Instagram in India. Niche, content format and how followers were gained all move these numbers."
          />
          <StatList items={[
            { label: "Interactions per post", value: formatCompact(toNum(l) + toNum(c) + toNum(s)) },
            { label: "Followers", value: formatCompact(followers) },
          ]} />
        </>
      }
    />
  );
}
