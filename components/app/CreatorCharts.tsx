"use client";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, LabelList, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fmtCompact } from "@/lib/format";
import { Grow } from "@/components/motion/grow";

// ink, orange, grey, blue (4th series only), light grey, dark grey
export const CHART = ["var(--color-zinc-950)", "var(--color-lens-500)", "var(--color-zinc-400)", "var(--color-lens-300)", "var(--color-zinc-300)", "var(--color-zinc-600)"];
const INK = CHART[0];
const ORANGE = CHART[1];
const GREY = CHART[2];
const GRID = "var(--color-zinc-200)";
const mono = "var(--font-mono), ui-monospace, monospace";
const axis = { fontSize: 11, fill: "var(--color-zinc-500)", fontFamily: mono };
const tip = {
  cursor: { stroke: GREY, strokeWidth: 1, fill: "rgba(10,10,10,0.04)" },
  contentStyle: { borderRadius: 12, border: "1px solid var(--color-zinc-200)", boxShadow: "none", fontSize: 12, padding: "6px 10px", background: "var(--color-white)", color: "var(--color-zinc-950)" },
  labelStyle: { color: "var(--color-zinc-600)", marginBottom: 2 },
  itemStyle: { fontFamily: mono, color: INK, padding: 0 },
};

export type Snap = { date: string; followers: number; engagementRate: number; avgViews: number };
const month = (d: string) => new Date(d).toLocaleDateString("en-IN", { month: "short" });
const monthLong = (d: unknown) => new Date(String(d)).toLocaleDateString("en-IN", { month: "long", year: "numeric" });

export function GrowthChart({ data }: { data: Snap[] }) {
  return (
    <div className="h-60" role="img" aria-label="Follower growth over 12 months">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ left: 0, right: 8, top: 8 }}>
          <defs><linearGradient id="gfill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={INK} stopOpacity={0.14} /><stop offset="100%" stopColor={INK} stopOpacity={0} /></linearGradient></defs>
          <CartesianGrid stroke={GRID} strokeWidth={1} vertical={false} />
          <XAxis dataKey="date" tickFormatter={month} tick={axis} axisLine={false} tickLine={false} />
          <YAxis tickFormatter={fmtCompact} tick={axis} axisLine={false} tickLine={false} width={52} domain={["auto", "auto"]} />
          <Tooltip {...tip} labelFormatter={monthLong} formatter={(v) => [Number(v).toLocaleString("en-IN"), "Followers"]} />
          <Area isAnimationActive animationDuration={700} animationEasing="ease-out" type="monotone" dataKey="followers" stroke={INK} strokeWidth={1.75} fill="url(#gfill)" dot={false} activeDot={{ r: 3, fill: INK, stroke: "var(--color-white)" }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function EngagementBars({ data }: { data: Snap[] }) {
  return (
    <div className="h-60" role="img" aria-label="Engagement rate by month">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ left: 0, right: 8, top: 8 }}>
          <CartesianGrid stroke={GRID} strokeWidth={1} vertical={false} />
          <XAxis dataKey="date" tickFormatter={month} tick={axis} axisLine={false} tickLine={false} />
          <YAxis tickFormatter={(v) => `${v}%`} tick={axis} axisLine={false} tickLine={false} width={40} />
          <Tooltip {...tip} labelFormatter={monthLong} formatter={(v) => [`${Number(v).toFixed(2)}%`, "Engagement"]} />
          <Bar isAnimationActive animationDuration={600} animationEasing="ease-out" dataKey="engagementRate" fill="var(--color-zinc-300)" radius={[2, 2, 0, 0]} maxBarSize={22}>
            {data.map((d, i) => <Cell key={d.date} fill={i === data.length - 1 ? ORANGE : "var(--color-zinc-300)"} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Gender split as one proportional bar with a mono legend (replaces the donut). */
export function GenderDonut({ gender }: { gender: { female: number; male: number; other: number } }) {
  const parts = [
    { name: "Female", value: gender.female, color: INK },
    { name: "Male", value: gender.male, color: ORANGE },
    { name: "Other", value: gender.other, color: GREY },
  ].filter((d) => d.value > 0);
  return (
    <div role="img" aria-label={`Audience gender split: ${parts.map((p) => `${p.name} ${p.value}%`).join(", ")}`}>
      <div className="flex h-2.5 gap-px overflow-hidden rounded-[2px] bg-zinc-100">
        {parts.map((p, i) => <Grow key={p.name} delay={i * 120} className="h-full" style={{ width: `${p.value}%`, background: p.color }} />)}
      </div>
      <ul className="mt-4 space-y-2">
        {parts.map((p) => (
          <li key={p.name} className="flex items-center justify-between text-sm">
            <span className="inline-flex items-center gap-2 text-zinc-600"><span className="size-2 rounded-[2px]" style={{ background: p.color }} />{p.name}</span>
            <span className="font-mono tnum text-zinc-900">{p.value}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AgeBars({ bands }: { bands: { label: string; pct: number }[] }) {
  return (
    <div className="h-44" role="img" aria-label="Audience age distribution">
      <ResponsiveContainer>
        <BarChart data={bands} margin={{ left: 0, right: 0, top: 16 }}>
          <XAxis dataKey="label" tick={axis} axisLine={{ stroke: GRID }} tickLine={false} />
          <YAxis hide domain={[0, "dataMax"]} />
          <Tooltip {...tip} formatter={(v) => [`${v}%`, "Audience"]} />
          <Bar isAnimationActive animationDuration={600} animationEasing="ease-out" dataKey="pct" fill={INK} radius={[2, 2, 0, 0]} maxBarSize={28}>
            <LabelList dataKey="pct" position="top" formatter={(v) => `${v}%`} style={{ ...axis, fontSize: 10 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CityBars({ cities }: { cities: { city: string; pct: number }[] }) {
  const max = Math.max(1, ...cities.map((c) => c.pct));
  return (
    <ul className="space-y-2.5" aria-label="Top audience cities">
      {cities.map((c, i) => (
        <li key={c.city} className="grid grid-cols-[5.5rem_1fr_2.5rem] items-center gap-2 text-sm">
          <span className="truncate text-zinc-600">{c.city}</span>
          <span className="h-2 overflow-hidden rounded-[2px] bg-zinc-100"><Grow delay={i * 70} className="h-full rounded-[2px] bg-zinc-900" style={{ width: `${(c.pct / max) * 100}%` }} /></span>
          <span className="text-right font-mono text-xs tnum text-zinc-900">{c.pct}%</span>
        </li>
      ))}
    </ul>
  );
}

export type CompareSeries = { id: string; name: string; data: Snap[] };
export function CompareGrowthChart({ series }: { series: CompareSeries[] }) {
  // Index each series to 100 at the first month so differently sized creators are comparable.
  const rows = (series[0]?.data ?? []).map((s, i) => {
    const row: Record<string, number | string> = { date: s.date };
    series.forEach((x) => { const base = x.data[0]?.followers || 1; row[x.id] = Math.round(((x.data[i]?.followers ?? base) / base) * 1000) / 10; });
    return row;
  });
  // Order: ink, orange, mid grey, blue
  return (
    <div className="h-72" role="img" aria-label="Follower growth indexed to 100 at start">
      <ResponsiveContainer>
        <LineChart data={rows} margin={{ left: 0, right: 8, top: 8 }}>
          <CartesianGrid stroke={GRID} strokeWidth={1} vertical={false} />
          <XAxis dataKey="date" tickFormatter={month} tick={axis} axisLine={false} tickLine={false} />
          <YAxis tick={axis} axisLine={false} tickLine={false} width={40} domain={["auto", "auto"]} />
          <Tooltip {...tip} labelFormatter={monthLong} />
          <Legend iconType="plainline" wrapperStyle={{ fontSize: 12, color: "var(--color-zinc-600)" }} />
          {series.map((x, i) => <Line isAnimationActive={false} key={x.id} name={x.name} dataKey={x.id} stroke={CHART[i % 4]} strokeWidth={1.5} dot={false} activeDot={{ r: 3 }} />)}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
