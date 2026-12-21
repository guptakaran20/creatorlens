"use client";
import { CountUp } from "@/components/motion";

/**
 * Renders a stat string like "₹1.8L", "-70%", "4 wks" or "8 of 10", counting the first number up
 * once visible. Anything without a number (e.g. "1 link" still has one) falls back to plain text.
 */
export function StatValue({ value, className, duration = 1200 }: { value: string; className?: string; duration?: number }) {
  const m = value.match(/^([^\d-]*)(-?\d+(?:\.\d+)?)(.*)$/);
  if (!m) return <span className={className}>{value}</span>;
  const [, pre, num, post] = m;
  const decimals = num.includes(".") ? num.split(".")[1].length : 0;
  return (
    <span className={className}>
      {pre}
      <CountUp value={Number(num)} duration={duration} format={(n) => n.toFixed(decimals)} />
      {post}
    </span>
  );
}
