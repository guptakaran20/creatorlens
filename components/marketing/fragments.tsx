"use client";
import { Check, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { CountUp, useInView } from "@/components/motion";
import { formatCompact } from "@/lib/calc/format";
import { AnimatedText } from "./animated-number";
import { useOnScreen, usePrefersReducedMotion, useTick } from "./hooks";

/** Sets data-shown once scrolled into view so the CSS helpers (draw-path, pop-in, grow-*) play. */
export function InView({ children, className }: { children: React.ReactNode; className?: string }) {
  const { ref, inView } = useInView<HTMLDivElement>("0px 0px -8% 0px");
  return <div ref={ref} data-shown={inView || undefined} className={className}>{children}</div>;
}

const tone = (dark?: boolean) => ({
  line: dark ? "border-white/10" : "border-zinc-200",
  soft: dark ? "bg-white/[0.05]" : "bg-zinc-50",
  mute: dark ? "text-zinc-500" : "text-zinc-500",
  body: dark ? "text-zinc-300" : "text-zinc-600",
  ink: dark ? "text-white" : "text-zinc-950",
  track: dark ? "bg-white/10" : "bg-zinc-100",
});

/* ───────── Growth chart ───────── */
const growth = [18, 20, 19, 25, 29, 28, 36, 40, 38, 47, 54, 63];
function smooth(pts: [number, number][]) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
  }
  return d;
}

export function GrowthChart({ dark, className }: { dark?: boolean; className?: string }) {
  const t = tone(dark);
  const w = 420, h = 112, pad = 8;
  const max = 70;
  const pts = growth.map((v, i) => [pad + (i / 11) * (w - pad * 2), h - pad - (v / max) * (h - pad * 2)] as [number, number]);
  const d = smooth(pts);
  const last = pts[11];
  const months = ["Jan", "Mar", "May", "Jul", "Sep", "Nov"];
  return (
    <InView className={cn("w-full", className)}>
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="label-mono !text-zinc-500">Followers, 12 months</p>
          <p className={cn("mt-1 font-mono text-2xl tnum", t.ink)}>+<CountUp value={38.6} format={(n) => n.toFixed(1)} />%</p>
        </div>
        <p className="label-mono !text-zinc-500">sample data</p>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="mt-4 h-auto w-full overflow-visible" aria-hidden>
        {[0.25, 0.5, 0.75].map((g) => <line key={g} x1="0" x2={w} y1={h * g} y2={h * g} stroke={dark ? "#ffffff" : "#000000"} strokeOpacity="0.07" strokeDasharray="2 4" />)}
        <defs>
          <linearGradient id={`g-${dark ? "d" : "l"}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#ff4d00" stopOpacity="0.22" /><stop offset="1" stopColor="#ff4d00" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${d} L${w - pad},${h} L${pad},${h} Z`} fill={`url(#g-${dark ? "d" : "l"})`} className="late-in" style={{ "--d": "900ms" } as React.CSSProperties} />
        <path d={d} pathLength={1} className="draw-path" fill="none" stroke={dark ? "#fff" : "#0a0a0a"} strokeWidth="2" strokeLinecap="round" />
        <g className="late-in" style={{ "--d": "1500ms" } as React.CSSProperties}>
          <circle cx={last[0]} cy={last[1]} r="4" fill="#ff4d00" />
          <circle cx={last[0]} cy={last[1]} r="4" fill="#ff4d00" className="animate-ring" style={{ transformOrigin: `${last[0]}px ${last[1]}px` }} />
        </g>
      </svg>
      <div className="mt-2 flex justify-between font-mono text-[10px] text-zinc-500">{months.map((m) => <span key={m}>{m}</span>)}</div>
    </InView>
  );
}

/* ───────── Kanban ───────── */
const cardsInit = [
  { id: "tara", name: "Tara Joshi", fee: "₹22K", col: 0 },
  { id: "ira", name: "Ira Bose", fee: "₹65K", col: 0 },
  { id: "kabir", name: "Kabir Menon", fee: "₹1.2L", col: 1 },
  { id: "meera", name: "Meera Kapoor", fee: "₹38K", col: 2 },
  { id: "anjali", name: "Anjali Nair", fee: "₹15K", col: 2 },
];
const moves: { id: string; to: number }[] = [{ id: "tara", to: 1 }, { id: "kabir", to: 2 }, { id: "ira", to: 1 }, { id: "tara", to: 2 }];
const cols = ["Shortlisted", "Outreach", "Live"];

export function KanbanMini({ dark, className }: { dark?: boolean; className?: string }) {
  const t = tone(dark);
  const { ref, on } = useOnScreen<HTMLDivElement>();
  const reduce = usePrefersReducedMotion();
  const tick = useTick(2000, on && !reduce);
  const step = tick % (moves.length + 1); // last step is a rest on the final state, then restart
  const applied = moves.slice(0, step);
  const cards = cardsInit.map((c) => ({ ...c, col: applied.reduce((col, m) => (m.id === c.id ? m.to : col), c.col) }));
  const active = step > 0 ? moves[step - 1].id : null;
  const slotOf = (id: string) => {
    const c = cards.find((x) => x.id === id)!;
    return cards.filter((x) => x.col === c.col && cardsInit.findIndex((y) => y.id === x.id) <= cardsInit.findIndex((y) => y.id === id)).length - 1;
  };
  return (
    <div ref={ref} className={cn("w-full", className)}>
      <div className="grid grid-cols-3 gap-3">
        {cols.map((c, i) => (
          <p key={c} className="label-mono flex items-center justify-between !text-zinc-500">{c}<span className={cn("tnum", t.mute)}>{cards.filter((x) => x.col === i).length}</span></p>
        ))}
      </div>
      <div className="relative mt-3 h-[8.75rem]">
        <div className="absolute inset-0 grid grid-cols-3 gap-3" aria-hidden>
          {cols.map((c) => <div key={c} className={cn("rounded-control border border-dashed", t.line)} />)}
        </div>
        {cards.map((c) => (
          <div
            key={c.id}
            className={cn("absolute left-0 top-0 w-[calc((100%-1.5rem)/3)] px-1.5 transition-[transform] duration-[600ms] ease-[cubic-bezier(0.2,0.7,0.2,1)]")}
            style={{ transform: `translate(calc(${c.col} * (100% + 0.75rem)), ${slotOf(c.id) * 2.7 + 0.25}rem)` }}
          >
            <div className={cn("flex h-[2.25rem] items-center justify-between gap-1 rounded-[5px] border px-2 text-[11px] transition-colors duration-300", dark ? "border-white/15 bg-zinc-900" : "border-zinc-200 bg-white", active === c.id && "!border-lens-500")}>
              <span className={cn("truncate font-medium", t.ink)}>{c.name.split(" ")[0]}</span>
              <span className="font-mono text-zinc-500 max-sm:hidden">{c.fee}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ───────── Report KPIs ───────── */
const kpis = [
  { label: "Reach", value: 6.4, fmt: (n: number) => `${n.toFixed(1)}L` },
  { label: "Views", value: 11.2, fmt: (n: number) => `${n.toFixed(1)}L` },
  { label: "ER", value: 4.8, fmt: (n: number) => `${n.toFixed(1)}%` },
  { label: "CPE", value: 3.9, fmt: (n: number) => `₹${n.toFixed(2)}` },
];
const bars = [38, 52, 44, 71, 58, 86, 64, 78];

export function ReportStrip({ dark, className }: { dark?: boolean; className?: string }) {
  const t = tone(dark);
  return (
    <InView className={cn("w-full", className)}>
      <div className={cn("grid grid-cols-2 gap-px overflow-hidden rounded-control border sm:grid-cols-4", t.line, dark ? "bg-white/10" : "bg-zinc-200")}>
        {kpis.map((k) => (
          <div key={k.label} className={cn("px-3 py-3", dark ? "bg-zinc-950" : "bg-white")}>
            <p className="label-mono !text-zinc-500">{k.label}</p>
            <p className={cn("mt-1 font-mono text-xl tnum", t.ink)}><CountUp value={k.value} format={k.fmt} /></p>
          </div>
        ))}
      </div>
      <div className="mt-4 flex h-16 items-end gap-1.5" aria-hidden>
        {bars.map((b, i) => (
          <div key={i} className="flex-1" style={{ height: `${b}%` }}>
            <div className={cn("grow-y h-full rounded-t-[2px]", i === 5 ? "bg-lens-500" : dark ? "bg-white/20" : "bg-zinc-200")} style={{ "--d": `${200 + i * 70}ms` } as React.CSSProperties} />
          </div>
        ))}
      </div>
      <p className="label-mono mt-2 !text-zinc-500">Reach per post · illustrative figures</p>
    </InView>
  );
}

/* ───────── Parsed query / discovery ───────── */
const chipSet = ["niche: fitness", "city: Pune", "fee < ₹50,000", "ER > 4%"];
const resultRows = [["Tara Joshi", "6.2%", 78], ["Dev Rathi", "5.4%", 74], ["Sana Qureshi", "4.9%", 69]] as const;

export function DiscoveryFragment({ dark, className }: { dark?: boolean; className?: string }) {
  const t = tone(dark);
  return (
    <InView className={cn("w-full", className)}>
      <div className={cn("flex items-center gap-2 rounded-control border px-3 py-2.5 text-sm", t.line, t.soft)}>
        <Search className="size-4 shrink-0 text-zinc-500" aria-hidden />
        <span className={cn("truncate", t.ink)}>Fitness creators in Pune under ₹50k, ER above 4%</span>
      </div>
      <p className="label-mono mt-4 !text-zinc-500">Parsed from your sentence</p>
      <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-xs">
        {chipSet.map((c, i) => (
          <span key={c} className={cn("pop-in rounded-control border px-2 py-1", dark ? "border-white/20 text-zinc-200" : "border-zinc-300 text-zinc-800")} style={{ "--d": `${300 + i * 140}ms` } as React.CSSProperties}>{c}</span>
        ))}
      </div>
      <ul className={cn("mt-4 divide-y border-y text-sm", dark ? "divide-white/10 border-white/10" : "divide-zinc-200 border-zinc-200")}>
        {resultRows.map(([n, er, fit], i) => (
          <li key={n} className="pop-in flex items-center justify-between gap-3 py-2" style={{ "--d": `${900 + i * 140}ms` } as React.CSSProperties}>
            <span className={cn("truncate", t.ink)}>{n}</span>
            <span className="flex items-center gap-4 font-mono text-xs text-zinc-500">ER {er}<span className={cn("w-5 text-right text-sm", i === 0 ? "text-lens-500" : t.ink)}>{fit}</span></span>
          </li>
        ))}
      </ul>
      <p className="mt-3 font-mono text-xs text-zinc-500"><CountUp value={38} /> of 2,000 match</p>
    </InView>
  );
}

/* ───────── AI fit reasons ───────── */
const reasons = ["Pune-based, wellness niche", "ER 6.2% is 2x the niche median", "Fee sits inside the ₹50K budget", "Audience skews 18 to 24, below your 25+ target"];

export function AiFragment({ dark, className }: { dark?: boolean; className?: string }) {
  const t = tone(dark);
  const r = 26;
  return (
    <InView className={cn("w-full", className)}>
      <div className="flex items-center gap-4">
        <div className="relative size-16 shrink-0">
          <svg viewBox="0 0 64 64" className="size-16 -rotate-90" aria-hidden>
            <circle cx="32" cy="32" r={r} fill="none" strokeWidth="4" stroke={dark ? "#ffffff" : "#000000"} strokeOpacity="0.1" />
            <circle cx="32" cy="32" r={r} fill="none" strokeWidth="4" stroke="#ff4d00" strokeLinecap="round" pathLength={1} className="draw-path" style={{ "--end": 0.22 } as React.CSSProperties} />
          </svg>
          <span className={cn("absolute inset-0 flex items-center justify-center font-mono text-lg tnum", t.ink)}><CountUp value={78} /></span>
        </div>
        <div>
          <p className={cn("text-sm font-medium", t.ink)}>Tara Joshi</p>
          <p className="label-mono !text-zinc-500">Fit score · why</p>
        </div>
      </div>
      <ul className="mt-4 space-y-2">
        {reasons.map((x, i) => (
          <li key={x} className={cn("pop-in flex items-start gap-2 text-xs leading-snug", t.body)} style={{ "--d": `${500 + i * 160}ms` } as React.CSSProperties}>
            <Check className="mt-px size-3.5 shrink-0 text-lens-500" aria-hidden />{x}
          </li>
        ))}
      </ul>
    </InView>
  );
}

/* ───────── Reach mini ───────── */
const follSteps = [20000, 50000, 120000, 300000];
export function ReachMini({ dark, className }: { dark?: boolean; className?: string }) {
  const t = tone(dark);
  const { ref, on } = useOnScreen<HTMLDivElement>();
  const reduce = usePrefersReducedMotion();
  const tick = useTick(2200, on && !reduce);
  const i = tick % follSteps.length;
  const f = follSteps[i];
  const pos = (i / (follSteps.length - 1)) * 100;
  return (
    <div ref={ref} className={cn("w-full", className)}>
      <div className="flex items-baseline justify-between">
        <p className="label-mono !text-zinc-500">Followers</p>
        <p className={cn("font-mono text-sm tnum", t.ink)}><AnimatedText value={formatCompact(f)} /></p>
      </div>
      <div className={cn("relative mt-3 h-1 rounded-full", t.track)}>
        <div className="absolute inset-y-0 left-0 rounded-full bg-lens-500 transition-[width] duration-700 ease-out" style={{ width: `${pos}%` }} />
        <div className={cn("absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-lens-500 transition-[left] duration-700 ease-out", dark ? "bg-zinc-950" : "bg-white")} style={{ left: `${pos}%` }} />
      </div>
      <p className="label-mono mt-6 !text-zinc-500">Estimated reach per Reel</p>
      <p className={cn("mt-1 font-mono text-2xl tnum", t.ink)}><AnimatedText value={`${formatCompact(f * 0.28)} to ${formatCompact(f * 0.42)}`} /></p>
      <p className="label-mono mt-2 !text-zinc-500">illustrative · planning estimate</p>
    </div>
  );
}
