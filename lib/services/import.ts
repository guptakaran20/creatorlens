import "server-only";
import { z } from "zod";
import { db } from "@/lib/db";

const social = z.object({
  platform: z.string().min(1), handle: z.string().min(1), url: z.string().min(1),
  source: z.string().default("linkinbio"), sourceUrl: z.string().nullish(),
});

export const CreatorRecord = z.object({
  platform: z.enum(["youtube", "instagram", "tiktok"]),
  externalId: z.string().min(1),
  handle: z.string().min(1),
  name: z.string().min(1),
  avatarUrl: z.string().nullish(),
  bio: z.string().default(""),
  country: z.string().default("IN"),
  language: z.string().nullish(),
  city: z.string().default(""),
  niches: z.union([z.string(), z.array(z.string())]).optional(),
  followers: z.number().int().min(0),
  avgViews: z.number().int().min(0).default(0),
  avgLikes: z.number().int().min(0).default(0),
  avgComments: z.number().int().min(0).default(0),
  engagementRate: z.number().min(0).default(0),
  website: z.string().nullish(),
  contactEmail: z.string().nullish(),
  contactSourceUrl: z.string().nullish(),
  socials: z.array(social).default([]),
  source: z.string().default("youtube_api"),
  sourceUrl: z.string().nullish(),
  fetchedAt: z.string().nullish(),
});
export type CreatorRecordInput = z.input<typeof CreatorRecord>;

export type ImportResult = { received: number; created: number; updated: number; errors: number; errorDetails: { index: number; message: string }[]; importRunId?: string };

const SOURCES = new Set(["youtube_api", "creator_site", "linkinbio", "import"]);
const utcDay = () => { const d = new Date(); d.setUTCHours(0, 0, 0, 0); return d; };

/** Validate records; invalid ones are counted as errors and never written. */
export function validateRecords(records: unknown[]) {
  const valid: z.infer<typeof CreatorRecord>[] = [];
  const errorDetails: { index: number; message: string }[] = [];
  records.forEach((r, index) => {
    const p = CreatorRecord.safeParse(r);
    if (p.success) valid.push(p.data);
    else errorDetails.push({ index, message: p.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") });
  });
  return { valid, errorDetails };
}

export async function importCreators(records: unknown[], runSource = "import"): Promise<ImportResult> {
  const { valid, errorDetails } = validateRecords(records);
  let created = 0, updated = 0, errors = errorDetails.length;
  const today = utcDay();
  for (const [i, r] of valid.entries()) {
    try {
      const niches = Array.isArray(r.niches) ? r.niches.join(",") : (r.niches ?? "");
      const common = {
        name: r.name, bio: r.bio, avatarUrl: r.avatarUrl ?? null, country: r.country, language: r.language ?? null,
        followers: r.followers, avgViews: r.avgViews, avgLikes: r.avgLikes, avgComments: r.avgComments, engagementRate: r.engagementRate,
        website: r.website ?? null, contactEmail: r.contactEmail ?? null, contactSourceUrl: r.contactSourceUrl ?? null,
        source: SOURCES.has(r.source) ? r.source : "import", sourceUrl: r.sourceUrl ?? null,
        dataOrigin: "public_api", lastFetchedAt: r.fetchedAt ? new Date(r.fetchedAt) : new Date(),
      };
      const existing = await db.creator.findUnique({ where: { platform_externalId: { platform: r.platform, externalId: r.externalId } }, select: { id: true } });
      const creator = existing
        ? await db.creator.update({ where: { id: existing.id }, data: { ...common, ...(niches && { niches }), ...(r.city && { city: r.city }) } })
        : await db.creator.create({ data: { ...common, platform: r.platform, externalId: r.externalId, handle: await freeHandle(r.handle, r.platform), niches, city: r.city, priceMin: 0, priceMax: 0 } });
      if (existing) updated++;
      else created++;
      await db.creatorMetricSnapshot.upsert({
        where: { creatorId_date: { creatorId: creator.id, date: today } },
        create: { creatorId: creator.id, date: today, followers: r.followers, engagementRate: r.engagementRate, avgViews: r.avgViews },
        update: { followers: r.followers, engagementRate: r.engagementRate, avgViews: r.avgViews },
      });
      for (const s of r.socials) {
        await db.creatorSocial.upsert({
          where: { creatorId_platform: { creatorId: creator.id, platform: s.platform } },
          create: { creatorId: creator.id, platform: s.platform, handle: s.handle, url: s.url, source: s.source, sourceUrl: s.sourceUrl ?? null },
          update: { handle: s.handle, url: s.url, source: s.source, sourceUrl: s.sourceUrl ?? null },
        });
      }
    } catch (e) {
      errors++;
      errorDetails.push({ index: i, message: e instanceof Error ? e.message : "write failed" });
    }
  }
  const run = await db.importRun.create({ data: { source: runSource, received: records.length, created, updated, errors } });
  return { received: records.length, created, updated, errors, errorDetails, importRunId: run.id };
}

/** Creator.handle is globally unique; avoid collisions across platforms. */
async function freeHandle(handle: string, platform: string) {
  const h = handle.replace(/^@/, "");
  if (!(await db.creator.findUnique({ where: { handle: h }, select: { id: true } }))) return h;
  return `${h}-${platform}`;
}

/** Parse NDJSON text; unparseable lines become null so they count as errors. */
export function parseNdjson(text: string): unknown[] {
  return text.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } });
}
