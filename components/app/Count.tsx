"use client";
import { CountUp } from "@/components/motion/count-up";
import { fmtCompact, fmtNum, fmtRupees } from "@/lib/format";
import { formatCompact, formatINR } from "@/lib/calc/format";

const KINDS = {
  num: (n: number) => fmtNum(Math.round(n)),
  compact: fmtCompact,
  rupees: (n: number) => fmtRupees(Math.round(n)),
  rupees2: (n: number) => fmtRupees(Math.round(n * 100) / 100),
  pct2: (n: number) => `${n.toFixed(2)}%`,
  pct1: (n: number) => `${n.toFixed(1)}%`,
  calcCompact: formatCompact,
  calcInr: formatINR,
} as const;
export type CountKind = keyof typeof KINDS;

/** Server-component friendly CountUp: pick a formatter by name (functions can't cross the server/client boundary). */
export function Count({ value, kind = "num", duration }: { value: number; kind?: CountKind; duration?: number }) {
  return <CountUp value={value} format={KINDS[kind]} duration={duration} />;
}
