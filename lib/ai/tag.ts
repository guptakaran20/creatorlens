import "server-only";
import { z } from "zod";
import { db } from "@/lib/db";
import { MODEL_FAST } from "./client";
import { CapReached, cachedParse } from "./cache";
import { keywordTag, type Tags } from "./fallback";

export const TagSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      niches: z.array(z.string()).max(3),
      language: z.string(),
      contentFormats: z.array(z.string()),
      brandSafety: z.enum(["safe", "review"]),
    }),
  ),
});

const SYSTEM = `Tag each influencer from its bio and current niches. Return one item per input id.
niches: up to 3 lowercase from fashion, beauty, fitness, food, travel, tech, finance, parenting, gaming, comedy, education, home decor, photography, wellness, sustainability.
language: ISO 639-1 code. contentFormats: e.g. reels, vlogs, tutorials, reviews, livestream. brandSafety: "review" if content is risky for brands (gambling, adult, hate), else "safe".`;

export const BATCH = 20;

export async function tagCreators(orgId: string, ids: string[]) {
  const creators = await db.creator.findMany({ where: { id: { in: ids } } });
  const result: Record<string, Tags & { source: "ai" | "heuristic" }> = {};
  let capReached = false;
  for (let i = 0; i < creators.length; i += BATCH) {
    const batch = creators.slice(i, i + BATCH);
    const payload = batch.map((c) => ({ id: c.id, bio: c.bio.slice(0, 300), niches: c.niches, language: c.language }));
    let out: z.infer<typeof TagSchema> | null = null;
    if (!capReached) {
      try {
        out = await cachedParse({
          orgId, kind: "tag", model: MODEL_FAST, system: SYSTEM, schema: TagSchema,
          user: JSON.stringify(payload), input: payload, maxTokens: 2000,
        });
      } catch (e) {
        if (!(e instanceof CapReached)) throw e;
        capReached = true;
      }
    }
    const byId = new Map(out?.items.map((t) => [t.id, t]));
    for (const c of batch) {
      const t = byId.get(c.id);
      const tags: Tags & { source: "ai" | "heuristic" } = t
        ? { niches: t.niches, language: t.language, contentFormats: t.contentFormats, brandSafety: t.brandSafety, source: "ai" }
        : { ...keywordTag(c), source: "heuristic" };
      result[c.id] = tags;
      await db.creator.update({ where: { id: c.id }, data: { aiTags: JSON.stringify(tags) } });
    }
  }
  return { tags: result, ...(capReached ? { capReached } : {}) };
}
