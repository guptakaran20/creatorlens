import "server-only";
import Papa from "papaparse";
import { db } from "@/lib/db";

export const STATUSES = ["shortlisted", "contacted", "negotiating", "confirmed", "live", "completed", "declined"] as const;
export type CcStatus = (typeof STATUSES)[number];

export type CampaignInput = {
  name: string; brief: string; goal?: string; budget?: number; start?: string | null; end?: string | null;
  niches?: string[]; targetCities?: string[]; status?: string;
};

export const listCampaigns = (orgId: string) =>
  db.campaign.findMany({ where: { orgId }, orderBy: { createdAt: "desc" }, include: { _count: { select: { creators: true } } } });

export const getCampaign = (orgId: string, id: string) =>
  db.campaign.findFirst({
    where: { id, orgId },
    include: {
      creators: {
        orderBy: [{ position: "asc" }, { id: "asc" }],
        include: { creator: true, posts: { orderBy: { postedAt: "desc" } }, outreach: { orderBy: { createdAt: "desc" }, take: 1 } },
      },
    },
  });

export async function createCampaign(orgId: string, userId: string, i: CampaignInput) {
  return db.campaign.create({
    data: {
      name: i.name, brief: i.brief, goal: i.goal ?? "awareness", budget: i.budget ?? 0, orgId, createdById: userId,
      niches: (i.niches ?? []).join(","), targetCities: (i.targetCities ?? []).join(","),
      start: i.start ? new Date(i.start) : null, end: i.end ? new Date(i.end) : null,
    },
  });
}

export async function updateCampaign(orgId: string, id: string, i: Partial<CampaignInput>) {
  const r = await db.campaign.updateMany({
    where: { id, orgId },
    data: {
      ...(i.name !== undefined && { name: i.name }),
      ...(i.brief !== undefined && { brief: i.brief }),
      ...(i.goal !== undefined && { goal: i.goal }),
      ...(i.budget !== undefined && { budget: i.budget }),
      ...(i.status !== undefined && { status: i.status }),
      ...(i.niches !== undefined && { niches: i.niches.join(",") }),
      ...(i.targetCities !== undefined && { targetCities: i.targetCities.join(",") }),
      ...(i.start !== undefined && { start: i.start ? new Date(i.start) : null }),
      ...(i.end !== undefined && { end: i.end ? new Date(i.end) : null }),
    },
  });
  return r.count > 0;
}

export async function addCampaignCreators(orgId: string, campaignId: string, creatorIds: string[]) {
  const c = await db.campaign.findFirst({ where: { id: campaignId, orgId }, select: { id: true } });
  if (!c) return null;
  const valid = await db.creator.findMany({ where: { id: { in: creatorIds } }, select: { id: true, priceMin: true, priceMax: true } });
  const have = new Set((await db.campaignCreator.findMany({ where: { campaignId, creatorId: { in: valid.map((v) => v.id) } }, select: { creatorId: true } })).map((x) => x.creatorId));
  const fresh = valid.filter((v) => !have.has(v.id));
  const pos = await db.campaignCreator.count({ where: { campaignId, status: "shortlisted" } });
  if (fresh.length)
    await db.campaignCreator.createMany({
      data: fresh.map((v, i) => ({ campaignId, creatorId: v.id, status: "shortlisted", position: pos + i, fee: Math.round((v.priceMin + v.priceMax) / 2 / 500) * 500 })),
    });
  return { added: fresh.length };
}

/** Update status/position/fee. When `position` is given, the target column is renumbered with the card inserted at that index. */
export async function updateCampaignCreator(orgId: string, id: string, p: { status?: CcStatus; position?: number; fee?: number; fitScore?: number }) {
  const cc = await db.campaignCreator.findFirst({ where: { id, campaign: { orgId } } });
  if (!cc) return null;
  const status = p.status ?? cc.status;
  await db.campaignCreator.update({
    where: { id },
    data: { status, ...(p.fee !== undefined && { fee: p.fee }), ...(p.fitScore !== undefined && { fitScore: p.fitScore }) },
  });
  if (p.position !== undefined || p.status !== undefined) {
    const col = await db.campaignCreator.findMany({ where: { campaignId: cc.campaignId, status, NOT: { id } }, orderBy: [{ position: "asc" }, { id: "asc" }], select: { id: true } });
    const idx = Math.max(0, Math.min(p.position ?? col.length, col.length));
    const ids = col.map((c) => c.id);
    ids.splice(idx, 0, id);
    await db.$transaction(ids.map((cid, position) => db.campaignCreator.update({ where: { id: cid }, data: { position } })));
  }
  return db.campaignCreator.findUnique({ where: { id } });
}

export async function removeCampaignCreator(orgId: string, id: string) {
  const r = await db.campaignCreator.deleteMany({ where: { id, campaign: { orgId } } });
  return r.count > 0;
}

export type PostInput = { platform?: string; url?: string | null; likes?: number; comments?: number; views?: number; reach?: number; shares?: number; postedAt?: string | null };

export async function addPost(orgId: string, campaignCreatorId: string, i: PostInput) {
  const cc = await db.campaignCreator.findFirst({ where: { id: campaignCreatorId, campaign: { orgId } }, include: { creator: true } });
  if (!cc) return null;
  return db.post.create({
    data: {
      campaignCreatorId, platform: i.platform || cc.creator.platform, url: i.url || null,
      likes: i.likes ?? 0, comments: i.comments ?? 0, views: i.views ?? 0, reach: i.reach ?? 0, shares: i.shares ?? 0,
      postedAt: i.postedAt ? new Date(i.postedAt) : null,
    },
  });
}

const int = (v: unknown) => {
  const n = Math.round(Number(String(v ?? "").replace(/,/g, "")));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

/** CSV columns: handle (or campaign_creator_id), platform, url, likes, comments, views, reach, shares, posted_at. */
export async function importPostsCsv(orgId: string, campaignId: string, csv: string) {
  const c = await getCampaign(orgId, campaignId);
  if (!c) return null;
  const parsed = Papa.parse<Record<string, string>>(csv, { header: true, skipEmptyLines: true, transformHeader: (h) => h.trim().toLowerCase().replace(/\s+/g, "_") });
  const byHandle = new Map(c.creators.map((x) => [x.creator.handle.toLowerCase().replace(/^@/, ""), x]));
  const byId = new Map(c.creators.map((x) => [x.id, x]));
  const errors: string[] = [];
  const data: { campaignCreatorId: string; platform: string; url: string | null; likes: number; comments: number; views: number; reach: number; shares: number; postedAt: Date | null }[] = [];
  parsed.data.forEach((row, i) => {
    const h = (row.handle ?? row.creator ?? "").trim().toLowerCase().replace(/^@/, "");
    const cc = byId.get((row.campaign_creator_id ?? "").trim()) ?? byHandle.get(h);
    if (!cc) { errors.push(`Row ${i + 2}: creator "${row.handle ?? row.creator ?? row.campaign_creator_id ?? ""}" is not in this campaign`); return; }
    const d = row.posted_at ? new Date(row.posted_at) : null;
    data.push({
      campaignCreatorId: cc.id, platform: (row.platform || cc.creator.platform).trim().toLowerCase(), url: row.url?.trim() || null,
      likes: int(row.likes), comments: int(row.comments), views: int(row.views), reach: int(row.reach), shares: int(row.shares),
      postedAt: d && !isNaN(d.getTime()) ? d : null,
    });
  });
  if (data.length) await db.post.createMany({ data });
  return { imported: data.length, errors };
}

export async function saveOutreach(orgId: string, campaignCreatorId: string, i: { subject: string; body: string; status?: string; aiGenerated?: boolean }) {
  const cc = await db.campaignCreator.findFirst({ where: { id: campaignCreatorId, campaign: { orgId } }, include: { outreach: { orderBy: { createdAt: "desc" }, take: 1 } } });
  if (!cc) return null;
  const last = cc.outreach[0];
  if (last) return db.outreachMessage.update({ where: { id: last.id }, data: { subject: i.subject, body: i.body, ...(i.status && { status: i.status }), ...(i.aiGenerated !== undefined && { aiGenerated: i.aiGenerated }) } });
  return db.outreachMessage.create({ data: { campaignCreatorId, subject: i.subject, body: i.body, status: i.status ?? "draft", aiGenerated: i.aiGenerated ?? false } });
}
