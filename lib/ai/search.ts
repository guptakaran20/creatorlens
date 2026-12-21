import "server-only";
import { z } from "zod";
import { searchCreators } from "@/lib/services/creators";
import { MODEL_FAST } from "./client";
import { CapReached, cachedParse } from "./cache";
import { ruleParseQuery, type Filters } from "./fallback";

export const FiltersSchema = z.object({
  filters: z.object({
    platforms: z.array(z.enum(["instagram", "youtube", "tiktok"])).optional(),
    niches: z.array(z.string()).optional(),
    cities: z.array(z.string()).optional(),
    followersMin: z.number().optional(),
    followersMax: z.number().optional(),
    erMin: z.number().optional(),
    priceMax: z.number().optional(),
    keywords: z.array(z.string()).optional(),
    sort: z.enum(["followers", "er", "price", "recent"]).optional(),
  }),
  explanation: z.string(),
});

const SYSTEM = `Convert a natural-language influencer search into structured filters for an Indian creator database.
Platforms: instagram, youtube, tiktok. Niches (lowercase): fashion, beauty, fitness, food, travel, tech, finance, parenting, gaming, comedy, education, home decor, photography, wellness, sustainability.
Cities use English names (Bengaluru not Bangalore). Convert "lakh"=100000, "k"=1000, "M"=1000000 to plain integers. engagement rate is a percent number.
Only set fields the query implies. explanation: one short sentence.`;

export type SearchCreator = Awaited<ReturnType<typeof runFilters>>["items"][number];

export async function runFilters(f: Filters, limit = 24) {
  const { items, total } = await searchCreators({
    platforms: f.platforms, niches: f.niches, cities: f.cities,
    followersMin: f.followersMin, followersMax: f.followersMax, erMin: f.erMin, priceMax: f.priceMax,
    keywords: f.keywords,
    sort: f.sort === "er" ? "engagement" : f.sort,
    pageSize: limit,
  });
  return { items, total };
}

export async function aiSearch(orgId: string, query: string) {
  const q = query.trim().slice(0, 300);
  let parsed: { filters: Filters; explanation: string } | null = null;
  let source: "ai" | "heuristic" = "heuristic";
  let capReached = false;
  try {
    const out = await cachedParse({
      orgId, kind: "search", model: MODEL_FAST, system: SYSTEM, schema: FiltersSchema,
      user: q, input: { q: q.toLowerCase() }, maxTokens: 600,
    });
    if (out) {
      parsed = out;
      source = "ai";
    }
  } catch (e) {
    if (!(e instanceof CapReached)) throw e;
    capReached = true;
  }
  if (!parsed) parsed = ruleParseQuery(q);
  const results = await runFilters(parsed.filters);
  return { ...parsed, ...results, source, ...(capReached ? { capReached } : {}) };
}

/** Re-run a (user-edited) filter set without calling the model. */
export async function searchWithFilters(filters: Filters) {
  return { filters, ...(await runFilters(filters)) };
}
