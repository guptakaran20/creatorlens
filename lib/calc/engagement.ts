import { type Tier, tierOf } from "./reach";

/** Typical engagement rate bands (% of followers, likes + comments + shares) per tier. Rough Indian-market guides. */
export const ER_BANDS: Record<Tier, [number, number]> = {
  nano: [4, 8], micro: [2.5, 5], mid: [1.5, 3.5], macro: [1, 2.5], mega: [0.6, 1.8],
};

export function engagementRate(followers: number, likes: number, comments: number, shares: number): number {
  if (!(followers > 0)) return 0;
  return ((Math.max(0, likes) + Math.max(0, comments) + Math.max(0, shares)) / followers) * 100;
}

export type ErVerdict = "below" | "typical" | "above";
export function erVerdict(er: number, followers: number): { tier: Tier; band: [number, number]; verdict: ErVerdict } {
  const tier = tierOf(followers);
  const band = ER_BANDS[tier];
  return { tier, band, verdict: er < band[0] ? "below" : er > band[1] ? "above" : "typical" };
}
