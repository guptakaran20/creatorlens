export const PLATFORMS = ["instagram", "youtube", "tiktok"] as const;
export const NICHES = [
  "fashion", "beauty", "fitness", "food", "travel", "tech", "finance", "parenting",
  "gaming", "comedy", "education", "home decor", "photography", "wellness", "sustainability",
];
export const CITIES = [
  "Mumbai", "Delhi", "Bengaluru", "Pune", "Hyderabad", "Chennai", "Kolkata", "Ahmedabad",
  "Jaipur", "Kochi", "Chandigarh", "Lucknow", "Indore", "Goa", "Surat",
];

const inr = new Intl.NumberFormat("en-IN");
export const fmtNum = (n: number) => inr.format(n);
/** Compact count. Keeps 2 decimals on millions so 1.96M and 1.99M stay distinguishable. */
export const fmtCompact = (n: number) =>
  n >= 10_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 1_000_000 ? `${(n / 1_000_000).toFixed(2)}M` : n >= 1_000 ? `${(n / 1_000).toFixed(1)}K` : String(n);
export const fmtRupees = (n: number) => `₹${inr.format(n)}`;
const shortRupee = (n: number) => (n >= 100_000 ? `${+(n / 100_000).toFixed(2)}L` : n >= 1_000 ? `${+(n / 1_000).toFixed(1)}k` : String(n));
/** "₹21–23.5k"; collapses the unit when both ends share one. */
export function fmtPriceRange(min: number, max: number) {
  if (!max) return "On request";
  if (min === max) return `₹${shortRupee(max)}`;
  const hi = shortRupee(max);
  const unit = hi.replace(/[\d.]/g, "");
  const lo = shortRupee(min);
  return `₹${lo.endsWith(unit) ? lo.slice(0, -unit.length) : lo}–${hi}`;
}
