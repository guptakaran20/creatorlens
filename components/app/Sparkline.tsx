"use client";
import { useId } from "react";
import { useInView } from "@/components/motion/reveal";

/** Tiny area+line chart that draws in once when scrolled into view. Final state is always complete. */
export function Sparkline({ values, className, label }: { values: number[]; className?: string; label: string }) {
  const { ref, inView } = useInView<SVGSVGElement>("0px");
  const id = useId();
  if (values.length < 2) return null;
  const w = 300, h = 72, pad = 4;
  const min = Math.min(...values), max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => [pad + (i / (values.length - 1)) * (w - pad * 2), h - pad - ((v - min) / span) * (h - pad * 2 - 6)] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = `${line} L${pts[pts.length - 1][0]} ${h} L${pts[0][0]} ${h} Z`;
  const [lx, ly] = pts[pts.length - 1];
  return (
    <svg ref={ref} data-draw data-shown={inView || undefined} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" role="img" aria-label={label} className={className}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--color-lens-500)" stopOpacity="0.22" /><stop offset="100%" stopColor="var(--color-lens-500)" stopOpacity="0" /></linearGradient></defs>
      <path d={area} fill={`url(#${id})`} data-fade-in-svg style={{ opacity: inView ? 1 : 0, transition: "opacity 600ms ease-out 300ms" }} />
      <path d={line} className="draw-line" pathLength={1} style={{ "--len": 1 } as React.CSSProperties} fill="none" stroke="var(--color-lens-500)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <circle cx={lx} cy={ly} r="3.5" fill="var(--color-zinc-950)" stroke="var(--color-lens-500)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" style={{ opacity: inView ? 1 : 0, transition: "opacity 300ms ease-out 900ms" }} />
    </svg>
  );
}
