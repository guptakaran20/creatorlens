import "server-only";
import { z } from "zod";
import { db } from "@/lib/db";
import { MODEL_FIT } from "./client";
import { CapReached, cachedParse } from "./cache";
import { heuristicFit, type Fit } from "./fallback";

export const FitSchema = z.object({
  score: z.number().min(0).max(100),
  verdict: z.enum(["strong", "good", "weak"]),
  reasons: z.array(z.string()).min(1).max(3),
  risks: z.array(z.string()).max(2),
  suggestedDeliverables: z.array(z.string()).min(1).max(3),
});

const SYSTEM = `You score how well an influencer fits a marketing campaign. Rubric (total 100):
niche overlap 35, target-city match 15, engagement rate vs ~3% median 25, price vs budget 15, follower tier 10.
verdict: strong >= 75, good 50-74, weak < 50. Give exactly 3 concise reasons, 0-2 risks, 1-3 suggested deliverables.
Use only the data provided; never invent metrics.`;

export type FitResult = Fit & { source: "ai" | "heuristic"; capReached?: boolean };

export async function scoreFit(orgId: string, creatorId: string, campaignId: string): Promise<FitResult | null> {
  const [creator, campaign] = await Promise.all([
    db.creator.findUnique({ where: { id: creatorId } }),
    db.campaign.findFirst({ where: { id: campaignId, orgId } }),
  ]);
  if (!creator || !campaign) return null;
  const c = {
    platform: creator.platform, niches: creator.niches, city: creator.city, followers: creator.followers,
    engagementRate: creator.engagementRate, priceMin: creator.priceMin, priceMax: creator.priceMax,
    bio: creator.bio.slice(0, 300), language: creator.language,
  };
  const k = {
    goal: campaign.goal, brief: campaign.brief.slice(0, 800), budget: campaign.budget,
    niches: campaign.niches, targetCities: campaign.targetCities,
  };
  let capReached = false;
  try {
    const out = await cachedParse({
      orgId, kind: "fit", model: MODEL_FIT, system: SYSTEM, schema: FitSchema,
      user: `Creator: ${JSON.stringify(c)}\nCampaign: ${JSON.stringify(k)}`,
      input: { c, k },
    });
    if (out) return { ...out, score: Math.round(out.score), source: "ai" };
  } catch (e) {
    if (!(e instanceof CapReached)) throw e;
    capReached = true;
  }
  return { ...heuristicFit(creator, campaign), source: "heuristic", ...(capReached ? { capReached } : {}) };
}
