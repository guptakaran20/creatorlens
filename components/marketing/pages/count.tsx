"use client";
import { CountUp } from "@/components/motion";
import { fmtCompact } from "@/lib/format";

/** CountUp with a named format, so server components need not pass functions. */
export function Count({ value, kind = "int" }: { value: number; kind?: "int" | "pct2" | "compact" }) {
  const format = kind === "pct2" ? (n: number) => n.toFixed(2) : kind === "compact" ? (n: number) => fmtCompact(Math.round(n)) : undefined;
  return <CountUp value={value} format={format} />;
}
