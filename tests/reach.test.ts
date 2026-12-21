import { describe, expect, it } from "vitest";
import { crossCreatorFactor, estimateReach, forecastCampaign, REACH_RATE, sameCreatorFactor, tierOf } from "@/lib/calc/reach";

describe("tierOf", () => {
  it("uses the documented boundaries", () => {
    expect(tierOf(9_999)).toBe("nano");
    expect(tierOf(10_000)).toBe("micro");
    expect(tierOf(100_000)).toBe("mid");
    expect(tierOf(500_000)).toBe("macro");
    expect(tierOf(1_000_000)).toBe("mega");
  });
});

describe("estimateReach", () => {
  it("applies the table when only followers are known", () => {
    const e = estimateReach({ platform: "instagram", format: "reel", followers: 50_000 });
    const [lo, hi] = REACH_RATE.reel.micro;
    expect(e.basis).toBe("followers");
    expect(e.reach.low).toBeCloseTo(50_000 * lo);
    expect(e.reach.high).toBeCloseTo(50_000 * hi);
    expect(e.impressions.mid).toBeCloseTo(e.reach.mid * 1.15);
  });
  it("prefers average views when given", () => {
    const e = estimateReach({ platform: "instagram", format: "reel", followers: 50_000, avgViews: 23_000 });
    expect(e.basis).toBe("views");
    expect(e.perPost.mid).toBeCloseTo(23_000 / 1.15);
    expect(e.impressions.mid).toBeCloseTo(23_000);
  });
  it("de-duplicates repeat posts but not impressions", () => {
    const one = estimateReach({ platform: "instagram", format: "static", followers: 50_000 });
    const three = estimateReach({ platform: "instagram", format: "static", followers: 50_000, posts: 3 });
    expect(three.reach.mid).toBeCloseTo(one.reach.mid * sameCreatorFactor(3));
    expect(three.reach.mid).toBeLessThan(one.reach.mid * 3);
    expect(three.impressions.mid).toBeCloseTo(one.impressions.mid * 3);
    expect(sameCreatorFactor(3)).toBeCloseTo(2.3);
  });
  it("applies cross-creator overlap", () => {
    expect(crossCreatorFactor(1)).toBe(1);
    expect(crossCreatorFactor(10)).toBeCloseTo(0.91);
    const a = estimateReach({ platform: "youtube", format: "yt_long", followers: 200_000 });
    const b = estimateReach({ platform: "youtube", format: "yt_long", followers: 200_000, creators: 4 });
    expect(b.reach.mid).toBeCloseTo(a.reach.mid * 4 * crossCreatorFactor(4));
  });
  it("computes CPM and CPE from the fee, widest at the low-reach end", () => {
    const e = estimateReach({ platform: "instagram", format: "reel", followers: 50_000, avgViews: 20_000, fee: 20_000 });
    expect(e.cpm!.mid).toBeCloseTo((20_000 / 20_000) * 1000);
    expect(e.cpm!.high).toBeGreaterThan(e.cpm!.low);
    expect(e.cpe!.mid).toBeCloseTo(20_000 / e.engagements.mid);
  });
  it("returns null costs without a fee and survives junk input", () => {
    expect(estimateReach({ platform: "instagram", format: "reel", followers: 1000 }).cpm).toBeNull();
    const e = estimateReach({ platform: "instagram", format: "reel", followers: NaN, posts: -2, creators: 0, fee: 100 });
    expect(e.reach.mid).toBe(0);
    expect(e.cpm).toBeNull();
    expect(e.posts).toBe(1);
  });
});

describe("forecastCampaign", () => {
  it("sums creators, applies overlap and blends CPM", () => {
    const f = forecastCampaign([
      { platform: "instagram", followers: 50_000, fee: 20_000 },
      { platform: "youtube", followers: 200_000, fee: 60_000 },
    ]);
    const a = estimateReach({ platform: "instagram", format: "reel", followers: 50_000 });
    const b = estimateReach({ platform: "youtube", format: "yt_long", followers: 200_000 });
    expect(f.reach.mid).toBeCloseTo((a.reach.mid + b.reach.mid) * crossCreatorFactor(2));
    expect(f.impressions.mid).toBeCloseTo(a.impressions.mid + b.impressions.mid);
    expect(f.fee).toBe(80_000);
    expect(f.cpm!.mid).toBeCloseTo((80_000 / f.impressions.mid) * 1000);
  });
  it("handles an empty list", () => {
    const f = forecastCampaign([]);
    expect(f.reach.mid).toBe(0);
    expect(f.cpm).toBeNull();
  });
});

import { erVerdict, engagementRate } from "@/lib/calc/engagement";
import { estimateBudget } from "@/lib/calc/cost";

describe("engagement and cost helpers", () => {
  it("computes engagement rate and verdict by tier", () => {
    expect(engagementRate(48_000, 2_100, 140, 60)).toBeCloseTo(4.79, 1);
    expect(engagementRate(0, 1, 1, 1)).toBe(0);
    expect(erVerdict(4.8, 48_000).verdict).toBe("typical");
    expect(erVerdict(1, 48_000).verdict).toBe("below");
    expect(erVerdict(9, 5_000).verdict).toBe("above");
  });
  it("scales budget by creators and deliverables", () => {
    const b = estimateBudget("instagram", "micro", 4, 2);
    expect(b.units).toBe(8);
    expect(b.low).toBe(8_000 * 8);
    expect(estimateBudget("youtube", "micro", 1, 1).perLow).toBe(13_000);
  });
});
