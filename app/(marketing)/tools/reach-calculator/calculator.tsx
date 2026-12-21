"use client";
import { useState } from "react";
import { Label, Select } from "@/components/ui/form";
import { defaultFormat, estimateReach, FORMATS, formatsFor, TIERS, type ContentFormat, type Platform } from "@/lib/calc/reach";
import { formatCompact, formatINR, formatNumber } from "@/lib/calc/format";
import { BenchmarkScale, NumberField, ResultHead, StatList, ToolLayout, toNum } from "../_components/tool-ui";

const clampInt = (v: string, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.floor(toNum(v)) || lo));
const rng = (r: { low: number; high: number }, f = formatCompact) => `${f(r.low)} to ${f(r.high)}`;

export function ReachCalculator() {
  const [platform, setPlatform] = useState<Platform>("instagram");
  const [format, setFormat] = useState<ContentFormat>("reel");
  const [followers, setFollowers] = useState("50000");
  const [views, setViews] = useState("");
  const [posts, setPosts] = useState("3");
  const [creators, setCreators] = useState("1");
  const [fee, setFee] = useState("");

  const changePlatform = (p: Platform) => { setPlatform(p); setFormat(defaultFormat(p)); };
  const nPosts = clampInt(posts, 1, 100);
  const nCreators = clampInt(creators, 1, 500);
  const e = estimateReach({ platform, format, followers: toNum(followers), avgViews: toNum(views) || undefined, posts: nPosts, creators: nCreators, fee: toNum(fee) || undefined });
  const ok = toNum(followers) > 0;
  const t = TIERS.find((x) => x.id === e.tier)!;
  const [tl, th] = e.typicalRate.map((x) => x * 100);
  const max = Math.max(th * 1.6, e.rate.mid * 110);
  const fmtPct = (n: number) => (n >= 10 ? n.toFixed(0) : n.toFixed(1)).replace(/\.0$/, "");

  return (
    <ToolLayout
      inputs={
        <>
          <div className="grid grid-cols-2 gap-3">
            <div><Label htmlFor="p">Platform</Label>
              <Select id="p" value={platform} onChange={(ev) => changePlatform(ev.target.value as Platform)}>
                <option value="instagram">Instagram</option><option value="youtube">YouTube</option>
              </Select></div>
            <div><Label htmlFor="fmt">Format</Label>
              <Select id="fmt" value={format} onChange={(ev) => setFormat(ev.target.value as ContentFormat)}>
                {formatsFor(platform).map((f) => <option key={f} value={f}>{FORMATS[f].label}</option>)}
              </Select></div>
          </div>
          <NumberField id="fol" label={platform === "youtube" ? "Subscribers" : "Followers"} value={followers} onChange={setFollowers} />
          <NumberField id="av" label="Average views per post (optional)" value={views} onChange={setViews} placeholder="If known" hint="When filled, this replaces the follower-based estimate. Find it in the creator's analytics screenshot." />
          <div className="grid grid-cols-2 gap-3">
            <NumberField id="pp" label="Posts per creator" value={posts} onChange={setPosts} />
            <NumberField id="cr" label="Creators" value={creators} onChange={setCreators} />
          </div>
          <NumberField id="fee" label="Total fee (optional)" prefix="₹" value={fee} onChange={setFee} placeholder="e.g. 60000" hint="Adds cost per thousand impressions and per engagement." />
        </>
      }
      result={
        <>
          <ResultHead
            label="Estimated unique reach"
            value={ok ? rng(e.reach) : "—"}
            sub={ok ? <>{nPosts} {FORMATS[format].label.toLowerCase()}{nPosts > 1 ? "s" : ""} × {nCreators} creator{nCreators > 1 ? "s" : ""}, {t.label.toLowerCase()} tier. Based on {e.basis === "views" ? "the average views you entered" : "follower-tier benchmarks"}.</> : "Enter followers to see an estimate."}
          />
          <BenchmarkScale
            title={`Reach per post as % of ${platform === "youtube" ? "subscribers" : "followers"}`}
            max={max}
            value={ok ? e.rate.mid * 100 : null}
            valueLabel={`${fmtPct(e.rate.mid * 100)}%`}
            bands={[
              { label: "Low", from: 0, to: tl, display: `under ${fmtPct(tl)}%` },
              { label: "Typical", from: tl, to: th, display: `${fmtPct(tl)}% to ${fmtPct(th)}%` },
              { label: "High", from: th, to: max, display: `over ${fmtPct(th)}%` },
            ]}
            note={`Typical band for ${t.label.toLowerCase()} creators posting ${FORMATS[format].label.toLowerCase()}s. A custom view count that lands outside it deserves a question.`}
          />
          <StatList items={[
            { label: "Impressions", value: ok ? rng(e.impressions) : "—" },
            { label: "Engagements", value: ok ? rng(e.engagements) : "—" },
            { label: "Reach per post", value: ok ? rng(e.perPost) : "—" },
            { label: "De-duplication", value: `${Math.round((1 - e.dedupFactor) * 100)}% overlap removed` },
            ...(e.cpm ? [{ label: "CPM", value: `${formatINR(e.cpm.low)} to ${formatINR(e.cpm.high)}`, note: "per 1,000 impr." }] : []),
            ...(e.cpe ? [{ label: "CPE", value: `${formatINR(e.cpe.low)} to ${formatINR(e.cpe.high)}`, note: "per engagement" }] : []),
          ]} />
          <p className="mt-4 text-xs text-zinc-500">Planning estimate from conservative assumptions, not platform data. Impressions mid-point: <span className="font-mono">{ok ? formatNumber(e.impressions.mid) : "—"}</span>.</p>
        </>
      }
    />
  );
}
