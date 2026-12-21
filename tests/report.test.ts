import { describe, expect, it } from "vitest";
import { computeReport } from "@/lib/services/reports";

const post = (o: Partial<{ likes: number; comments: number; views: number; reach: number; shares: number; platform: string }> = {}) => ({ likes: 0, comments: 0, views: 0, reach: 0, shares: 0, platform: "instagram", ...o });
const row = (id: string, fee: number, posts = [post()], platform = "instagram") => ({ campaignCreatorId: id, name: id, handle: id, platform, fee, posts });

describe("computeReport", () => {
  it("computes CPE and CPM", () => {
    const r = computeReport([row("a", 10_000, [post({ likes: 800, comments: 150, shares: 50, views: 50_000, reach: 40_000 })])]);
    expect(r.kpis.engagements).toBe(1000);
    expect(r.kpis.cpe).toBe(10);
    expect(r.kpis.cpm).toBe(200);
    expect(r.kpis.er).toBeCloseTo(2);
  });
  it("guards divide by zero", () => {
    const r = computeReport([row("a", 5000, [post()])]);
    expect(r.kpis.cpe).toBeNull();
    expect(r.kpis.cpm).toBeNull();
    expect(r.kpis.er).toBeNull();
    expect(computeReport([]).kpis.spend).toBe(0);
  });
  it("aggregates per platform and ranks top performers", () => {
    const r = computeReport([
      row("a", 1000, [post({ likes: 10, views: 100 })]),
      row("b", 1000, [post({ likes: 500, views: 900, platform: "youtube" })], "youtube"),
      row("c", 1000, []),
    ]);
    expect(r.topPerformers.map((t) => t.handle)).toEqual(["b", "a"]);
    expect(r.byPlatform.find((p) => p.platform === "youtube")?.views).toBe(900);
    expect(r.kpis.spend).toBe(3000);
    expect(r.perCreator).toHaveLength(3);
  });
});
