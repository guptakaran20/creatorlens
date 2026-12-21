/** Indian-style number formatting shared by the public tools and in-app forecast. */
const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export function formatNumber(n: number): string {
  return inr.format(Math.round(n));
}

/** 12,400 -> "12.4K"; 3,40,000 -> "3.4 L"; 1.2 crore -> "1.2 Cr". Counts of people/views, no currency. */
export function formatCompact(n: number): string {
  const a = Math.abs(n);
  if (a >= 1_00_00_000) return `${trim(n / 1_00_00_000)}Cr`;
  if (a >= 1_00_000) return `${trim(n / 1_00_000)}L`;
  if (a >= 10_000) return `${trim(n / 1_000)}K`;
  return formatNumber(n);
}

export function formatINR(n: number): string {
  return `₹${formatNumber(n)}`;
}

export function formatINRCompact(n: number): string {
  const a = Math.abs(n);
  if (a >= 1_00_00_000) return `₹${trim(n / 1_00_00_000)}Cr`;
  if (a >= 1_00_000) return `₹${trim(n / 1_00_000)}L`;
  return formatINR(n);
}

function trim(v: number): string {
  const s = v >= 100 ? v.toFixed(0) : v.toFixed(1);
  return s.replace(/\.0$/, "");
}

export const pct = (n: number, digits = 1) => `${n.toFixed(digits)}%`;
