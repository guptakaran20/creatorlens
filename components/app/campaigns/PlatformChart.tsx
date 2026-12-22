"use client";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const INK = "var(--color-zinc-950)";
const ORANGE = "var(--color-lens-500)";
const MONO = "var(--font-mono), ui-monospace, monospace";
const tick = { fontSize: 11, fill: "var(--color-zinc-500)", fontFamily: MONO };
const compact = (v: number) => (v >= 1_000_000 ? `${+(v / 1_000_000).toFixed(1)}M` : v >= 1000 ? `${+(v / 1000).toFixed(1)}K` : String(v));
const label = (p: string) => p.charAt(0).toUpperCase() + p.slice(1);

export function PlatformChart({ data }: { data: { platform: string; views: number; engagements: number }[] }) {
  const rows = data.map((d) => ({ ...d, platform: label(d.platform) }));
  return (
    <div>
      <ul className="mb-3 flex gap-4 text-xs text-zinc-600">
        <li className="inline-flex items-center gap-1.5"><span className="size-2 rounded-[2px]" style={{ background: INK }} />Views</li>
        <li className="inline-flex items-center gap-1.5"><span className="size-2 rounded-[2px]" style={{ background: ORANGE }} />Engagements</li>
      </ul>
      <div className="h-56" role="img" aria-label={`Views and engagements by platform: ${rows.map((r) => `${r.platform} ${r.views} views, ${r.engagements} engagements`).join("; ")}`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} barGap={3} barCategoryGap="38%" margin={{ top: 4, right: 4, left: -8, bottom: 0 }}>
            <CartesianGrid stroke="var(--color-zinc-200)" strokeWidth={1} vertical={false} />
            <XAxis dataKey="platform" tickLine={false} axisLine={{ stroke: "var(--color-zinc-300)" }} tick={tick} />
            <YAxis tickLine={false} axisLine={false} tick={tick} tickFormatter={compact} width={44} />
            <Tooltip
              cursor={{ fill: "var(--color-zinc-100)" }}
              formatter={(v, n) => [Number(v).toLocaleString("en-IN"), n]}
              contentStyle={{ border: "1px solid var(--color-zinc-200)", borderRadius: 12, boxShadow: "none", fontSize: 12, fontFamily: MONO }}
              labelStyle={{ fontFamily: "var(--font-sans), sans-serif", fontWeight: 600 }}
            />
            <Bar dataKey="views" name="Views" fill={INK} barSize={14} radius={[2, 2, 0, 0]} isAnimationActive={false} />
            <Bar dataKey="engagements" name="Engagements" fill={ORANGE} barSize={14} radius={[2, 2, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
