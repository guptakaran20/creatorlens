/** Tiny inline trend line. Orange when the series grew, grey when flat or down. */
export function Sparkline({ values, width = 84, height = 24 }: { values: number[]; width?: number; height?: number }) {
  if (values.length < 2) return <span className="text-zinc-300" aria-hidden>–</span>;
  const min = Math.min(...values), max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => `${((i / (values.length - 1)) * (width - 4) + 2).toFixed(1)},${(height - 3 - ((v - min) / span) * (height - 6)).toFixed(1)}`);
  const up = values[values.length - 1] > values[0];
  const pct = values[0] ? ((values[values.length - 1] - values[0]) / values[0]) * 100 : 0;
  const last = pts[pts.length - 1].split(",");
  const color = up ? "#ff4d00" : "#a3a3a3";
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Followers ${pct >= 0 ? "up" : "down"} ${Math.abs(pct).toFixed(1)}% over 12 months`} className="overflow-visible">
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r="2" fill={color} />
    </svg>
  );
}
