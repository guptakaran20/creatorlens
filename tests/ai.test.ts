import { describe, expect, it, vi, beforeEach } from "vitest";
import { heuristicFit, ruleParseQuery, keywordTag } from "@/lib/ai/fallback";

const findUnique = vi.fn();
const count = vi.fn();
const upsert = vi.fn();
const parse = vi.fn();
vi.mock("@/lib/db", () => ({ db: { aiCache: { findUnique, count, upsert } } }));
vi.mock("@/lib/ai/client", () => ({
  PROMPT_VERSION: "v1",
  AI_DAILY_CAP: 2,
  getClient: () => ({ messages: { parse } }),
}));

const creator = { niches: "fashion,beauty", city: "Mumbai", followers: 50_000, engagementRate: 5, priceMin: 10_000, priceMax: 20_000 };
const campaign = { budget: 50_000, niches: "fashion", targetCities: "Mumbai,Delhi" };

describe("heuristicFit", () => {
  it("scores a perfect-ish match as strong", () => {
    const f = heuristicFit(creator, campaign);
    expect(f.score).toBeGreaterThanOrEqual(75);
    expect(f.verdict).toBe("strong");
    expect(f.reasons).toHaveLength(3);
  });
  it("scores a mismatch as weak with risks", () => {
    const f = heuristicFit({ ...creator, niches: "gaming", city: "Pune", engagementRate: 0.5, priceMin: 90_000, priceMax: 99_000 }, campaign);
    expect(f.verdict).toBe("weak");
    expect(f.risks.length).toBeGreaterThan(0);
    expect(f.score).toBeLessThanOrEqual(100);
  });
});

describe("ruleParseQuery", () => {
  it("parses under/over/city/niche/platform", () => {
    const { filters } = ruleParseQuery("fashion creators in Bangalore on instagram under 5 lakh followers over 50k");
    expect(filters.niches).toEqual(["fashion"]);
    expect(filters.cities).toEqual(["Bengaluru"]);
    expect(filters.platforms).toEqual(["instagram"]);
    expect(filters.followersMax).toBe(500_000);
    expect(filters.followersMin).toBe(50_000);
  });
  it("parses M, ER and budget", () => {
    const { filters } = ruleParseQuery("tech youtubers above 1.5M with engagement over 4% budget under 50k");
    expect(filters.followersMin).toBe(1_500_000);
    expect(filters.erMin).toBe(4);
    expect(filters.priceMax).toBe(50_000);
    expect(filters.platforms).toEqual(["youtube"]);
  });
});

describe("keywordTag", () => {
  it("extracts niches, formats, safety", () => {
    const t = keywordTag({ bio: "Skincare tips and makeup reels | casino promos", niches: "" });
    expect(t.niches).toContain("beauty");
    expect(t.contentFormats).toContain("reels");
    expect(t.brandSafety).toBe("review");
  });
  it("defaults to safe/en", () => {
    expect(keywordTag({ bio: "hello", niches: "food" })).toMatchObject({ niches: ["food"], language: "en", brandSafety: "safe" });
  });
});

describe("cache", () => {
  beforeEach(() => vi.clearAllMocks());
  it("key is stable across property order and varies by kind/model", async () => {
    const { cacheKey } = await import("@/lib/ai/cache");
    expect(cacheKey("fit", "m", { a: 1, b: { c: 2, d: 3 } })).toBe(cacheKey("fit", "m", { b: { d: 3, c: 2 }, a: 1 }));
    expect(cacheKey("fit", "m", { a: 1 })).not.toBe(cacheKey("tag", "m", { a: 1 }));
    expect(cacheKey("fit", "m", { a: 1 })).not.toBe(cacheKey("fit", "n", { a: 1 }));
  });
  it("throws CapReached over the cap but serves cache hits", async () => {
    const { cachedParse, CapReached } = await import("@/lib/ai/cache");
    const { z } = await import("zod");
    const schema = z.object({ x: z.number() });
    const opts = { orgId: "o", kind: "fit" as const, model: "m", system: "s", user: "u", schema, input: { a: 1 } };
    findUnique.mockResolvedValueOnce(null);
    count.mockResolvedValueOnce(2);
    await expect(cachedParse(opts)).rejects.toBeInstanceOf(CapReached);
    findUnique.mockResolvedValueOnce({ output: '{"x":7}' });
    await expect(cachedParse(opts)).resolves.toEqual({ x: 7 });
    expect(parse).not.toHaveBeenCalled();
  });
  it("calls the mocked SDK, stores result, falls back to null on bad output", async () => {
    const { cachedParse } = await import("@/lib/ai/cache");
    const { z } = await import("zod");
    const opts = { orgId: "o", kind: "fit" as const, model: "m", system: "s", user: "u", schema: z.object({ x: z.number() }), input: { a: 2 } };
    findUnique.mockResolvedValue(null);
    count.mockResolvedValue(0);
    parse.mockResolvedValueOnce({ parsed_output: { x: 1 }, usage: { input_tokens: 3, output_tokens: 4 } });
    await expect(cachedParse(opts)).resolves.toEqual({ x: 1 });
    expect(upsert).toHaveBeenCalledOnce();
    parse.mockResolvedValueOnce({ parsed_output: null });
    await expect(cachedParse(opts)).resolves.toBeNull();
    expect(parse.mock.calls[0][0]).not.toHaveProperty("temperature");
  });
});
