import { describe, expect, it } from "vitest";
import { benchmarkFrom, versus } from "@/lib/calc/benchmark";
import { csvEscape } from "@/lib/services/lists";

const t = (o: Partial<{ spend: number; views: number; reach: number; engagements: number; posts: number }>) => ({ spend: 0, views: 0, reach: 0, engagements: 0, posts: 1, ...o });

describe("benchmarkFrom", () => {
  it("pools sums before dividing, so bigger campaigns weigh more", () => {
    const b = benchmarkFrom([t({ spend: 10_000, views: 100_000, engagements: 1_000 }), t({ spend: 90_000, views: 100_000, engagements: 9_000 })])!;
    expect(b.campaigns).toBe(2);
    expect(b.cpe).toBe(10); // 100k / 10k, not the mean of 10 and 10
    expect(b.cpm).toBe(500);
    expect(b.er).toBeCloseTo(5);
  });
  it("skips campaigns without posts and returns null when none remain", () => {
    expect(benchmarkFrom([t({ posts: 0, spend: 5000 })])).toBeNull();
    expect(benchmarkFrom([])).toBeNull();
  });
  it("falls back to reach for ER and returns null ratios on zero denominators", () => {
    const b = benchmarkFrom([t({ spend: 1000, reach: 2000, engagements: 0 })])!;
    expect(b.er).toBe(0);
    expect(b.cpe).toBeNull();
    expect(b.cpm).toBeNull();
  });
});

describe("versus", () => {
  it("treats lower cost as better", () => {
    expect(versus(8, 10, true)).toMatchObject({ better: true, par: false });
    expect(versus(12, 10, true)).toMatchObject({ better: false });
    expect(versus(12, 10)).toMatchObject({ better: true });
  });
  it("calls tiny differences on par and handles missing values", () => {
    expect(versus(10.05, 10)).toMatchObject({ par: true, better: false });
    expect(versus(null, 10)).toBeNull();
    expect(versus(5, 0)).toBeNull();
  });
});

describe("csvEscape", () => {
  it("quotes separators and defuses formula prefixes in text only", () => {
    expect(csvEscape('a,"b"')).toBe('"a,""b"""');
    expect(csvEscape("=HYPERLINK(1)")).toBe("'=HYPERLINK(1)");
    expect(csvEscape("@handle")).toBe("'@handle");
    expect(csvEscape(-42)).toBe("-42");
    expect(csvEscape(null)).toBe("");
  });
});
