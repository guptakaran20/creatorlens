import "server-only";
import { z } from "zod";
import { db } from "@/lib/db";
import { MODEL_FAST } from "./client";
import { CapReached, cachedParse } from "./cache";
import { templateOutreach } from "./fallback";

export const OutreachSchema = z.object({ subject: z.string(), body: z.string() });
export const TONES = ["professional", "friendly", "casual"] as const;

const SYSTEM = `Write a short first-touch outreach email from a brand to an influencer about a campaign.
Under 120 words in the body, specific to the creator's niche, one clear call to action, no fake claims, no placeholders in brackets.`;

export async function draftOutreach(orgId: string, campaignCreatorId: string, tone: string = "professional") {
  const cc = await db.campaignCreator.findFirst({
    where: { id: campaignCreatorId, campaign: { orgId } },
    include: { creator: true, campaign: true },
  });
  if (!cc) return null;
  const creator = { name: cc.creator.name, niches: cc.creator.niches, platform: cc.creator.platform, bio: cc.creator.bio.slice(0, 300) };
  const campaign = { name: cc.campaign.name, brief: cc.campaign.brief.slice(0, 800), goal: cc.campaign.goal };
  let capReached = false;
  try {
    const out = await cachedParse({
      orgId, kind: "outreach", model: MODEL_FAST, system: SYSTEM, schema: OutreachSchema,
      user: `Tone: ${tone}\nCreator: ${JSON.stringify(creator)}\nCampaign: ${JSON.stringify(campaign)}`,
      input: { creator, campaign, tone }, maxTokens: 600,
    });
    if (out) return { ...out, source: "ai" as const };
  } catch (e) {
    if (!(e instanceof CapReached)) throw e;
    capReached = true;
  }
  return { ...templateOutreach(creator, campaign, { tone }), source: "heuristic" as const, ...(capReached ? { capReached } : {}) };
}
