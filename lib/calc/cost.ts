import { type Tier, tierOf } from "./reach";

/** Rough fee per deliverable (Instagram Reel) in rupees, [low, high] by tier. Planning guide, not a rate card. */
export const FEE_PER_POST: Record<Tier, [number, number]> = {
  nano: [1_500, 8_000],
  micro: [8_000, 45_000],
  mid: [45_000, 1_50_000],
  macro: [1_50_000, 5_00_000],
  mega: [5_00_000, 20_00_000],
};
/** Multiplier on the Instagram figure: YouTube dedicated or integrated videos cost more to produce. */
export const PLATFORM_FEE_MULT = { instagram: 1, youtube: 1.6 } as const;
export type FeePlatform = keyof typeof PLATFORM_FEE_MULT;

export const TIER_SAMPLE: Record<Tier, number> = { nano: 5_000, micro: 50_000, mid: 250_000, macro: 750_000, mega: 2_000_000 };

export function estimateBudget(platform: FeePlatform, tier: Tier, creators: number, deliverables: number) {
  const m = PLATFORM_FEE_MULT[platform];
  const [lo, hi] = FEE_PER_POST[tier];
  const units = Math.max(1, Math.floor(creators)) * Math.max(1, Math.floor(deliverables));
  const perLow = Math.round((lo * m) / 500) * 500;
  const perHigh = Math.round((hi * m) / 500) * 500;
  return { perLow, perHigh, units, low: perLow * units, high: perHigh * units, tier };
}
export { tierOf };
