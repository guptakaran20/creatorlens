"use client";
import { useEffect, useState } from "react";
import { useInView } from "./reveal";

/**
 * Counts from 0 to `value` once visible. `format` renders the number (default: en-IN grouping).
 * Server-renders the final value so there is no layout shift and no-JS users see the real figure.
 */
export function CountUp({ value, duration = 1100, format, className }: { value: number; duration?: number; format?: (n: number) => string; className?: string }) {
  const { ref, inView } = useInView<HTMLSpanElement>();
  const [n, setN] = useState<number | null>(null);
  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 4);
      setN(value * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
      else setN(null);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, duration]);
  const fmt = format ?? ((x: number) => Math.round(x).toLocaleString("en-IN"));
  return <span ref={ref} className={className}>{fmt(n ?? value)}</span>;
}
