"use client";
import { useEffect, useRef, useState } from "react";

const NUM = /\d[\d,]*(?:\.\d+)?/g;
const parse = (s: string) => parseFloat(s.replace(/,/g, ""));

/**
 * Renders a string and, when it changes, smoothly counts every number inside it from the old value to the new one.
 * Falls back to an instant swap when the two strings do not have the same number of figures, or under reduced motion.
 * Screen readers get the final value only.
 */
export function AnimatedText({ value, duration = 550, className }: { value: string; duration?: number; className?: string }) {
  const [text, setText] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    const from = prev.current;
    if (from === value) return;
    prev.current = value;
    const a = from.match(NUM) ?? [];
    const b = value.match(NUM) ?? [];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    if (reduce || !b.length || a.length !== b.length || from.replace(NUM, "#") !== value.replace(NUM, "#")) {
      raf = requestAnimationFrame(() => setText(value));
      return () => cancelAnimationFrame(raf);
    }
    const av = a.map(parse);
    const bv = b.map(parse);
    const dec = b.map((x) => (x.includes(".") ? x.split(".")[1].length : 0));
    const grouped = b.map((x) => x.includes(","));
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const e = 1 - Math.pow(1 - p, 3);
      let i = 0;
      setText(p >= 1 ? value : value.replace(NUM, () => {
        const k = i++;
        const n = av[k] + (bv[k] - av[k]) * e;
        return grouped[k] ? n.toLocaleString("en-IN", { minimumFractionDigits: dec[k], maximumFractionDigits: dec[k] }) : n.toFixed(dec[k]);
      }));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return (
    <>
      <span aria-hidden className={className}>{text}</span>
      <span className="sr-only">{value}</span>
    </>
  );
}
