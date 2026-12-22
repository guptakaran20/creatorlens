import "server-only";
import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { benchmarkFrom } from "@/lib/calc/benchmark";
export type { Benchmark } from "@/lib/calc/benchmark";

export type ReportPost = { likes: number; comments: number; views: number; reach: number; shares: number; platform: string };
export type ReportRow = {
  campaignCreatorId: string;
  name: string;
  handle: string;
  platform: string;
  status?: string;
  fee: number;
  posts: ReportPost[];
};
export type Totals = {
  spend: number; reach: number; views: number; likes: number; comments: number; shares: number;
  engagements: number; posts: number; er: number | null; cpe: number | null; cpm: number | null;
};
export type CreatorReport = Totals & { campaignCreatorId: string; name: string; handle: string; platform: string };
export type ReportData = {
  kpis: Totals;
  perCreator: CreatorReport[];
  topPerformers: CreatorReport[];
  byPlatform: { platform: string; views: number; engagements: number; posts: number }[];
};

const div = (a: number, b: number) => (b > 0 ? a / b : null);

function totals(spend: number, posts: ReportPost[]): Totals {
  const sum = (k: keyof ReportPost) => posts.reduce((s, p) => s + (Number(p[k]) || 0), 0);
  const likes = sum("likes"), comments = sum("comments"), shares = sum("shares"), views = sum("views"), reach = sum("reach");
  const engagements = likes + comments + shares;
  const er = div(engagements, views > 0 ? views : reach);
  const cpe = div(spend, engagements);
  const cpm = views > 0 ? (spend / views) * 1000 : null;
  return { spend, reach, views, likes, comments, shares, engagements, posts: posts.length, er: er === null ? null : er * 100, cpe, cpm };
}

/** CPE = spend / (likes+comments+shares); CPM = spend / views * 1000. Ratios are null when the denominator is 0. */
export function computeReport(rows: ReportRow[]): ReportData {
  const perCreator = rows.map((r) => ({
    campaignCreatorId: r.campaignCreatorId, name: r.name, handle: r.handle, platform: r.platform,
    ...totals(r.fee, r.posts),
  }));
  const kpis = totals(rows.reduce((s, r) => s + r.fee, 0), rows.flatMap((r) => r.posts));
  const plat = new Map<string, { platform: string; views: number; engagements: number; posts: number }>();
  for (const p of rows.flatMap((r) => r.posts)) {
    const e = plat.get(p.platform) ?? { platform: p.platform, views: 0, engagements: 0, posts: 0 };
    e.views += p.views; e.engagements += p.likes + p.comments + p.shares; e.posts += 1;
    plat.set(p.platform, e);
  }
  const topPerformers = perCreator.filter((c) => c.posts > 0).sort((a, b) => b.engagements - a.engagements).slice(0, 5);
  return { kpis, perCreator, topPerformers, byPlatform: [...plat.values()] };
}

/** Spend counts creators that are booked: confirmed, live or completed. */
const BOOKED = ["confirmed", "live", "completed"];

type CampaignWithPosts = Awaited<ReturnType<typeof loadCampaigns>>[number];

const loadCampaigns = (orgId: string, campaignId?: string) =>
  db.campaign.findMany({
    where: { orgId, ...(campaignId && { id: campaignId }) },
    orderBy: { createdAt: "desc" },
    include: { report: true, creators: { include: { creator: true, posts: true } } },
  });

function rowsFor(campaign: CampaignWithPosts): ReportRow[] {
  return campaign.creators
    .filter((c) => BOOKED.includes(c.status) || c.posts.length > 0)
    .map((c) => ({
      campaignCreatorId: c.id, name: c.creator.name, handle: c.creator.handle, platform: c.creator.platform,
      status: c.status, fee: c.fee, posts: c.posts,
    }));
}

export async function buildCampaignReport(orgId: string, campaignId: string) {
  const [campaign] = await loadCampaigns(orgId, campaignId);
  if (!campaign) return null;
  return { campaign: { id: campaign.id, name: campaign.name, goal: campaign.goal, budget: campaign.budget, status: campaign.status, start: campaign.start, end: campaign.end }, report: computeReport(rowsFor(campaign)) };
}

/** Benchmark for one campaign: every other campaign in the same workspace. Never shown on public links. */
export async function getWorkspaceBenchmark(orgId: string, campaignId: string) {
  const all = await loadCampaigns(orgId);
  return benchmarkFrom(all.filter((c) => c.id !== campaignId).map((c) => computeReport(rowsFor(c)).kpis));
}

const newToken = () => randomBytes(18).toString("base64url");

export async function getShareState(orgId: string, campaignId: string) {
  const c = await db.campaign.findFirst({ where: { id: campaignId, orgId }, select: { id: true, report: true } });
  if (!c) return null;
  return { token: c.report?.shareToken ?? null, isPublic: c.report?.isPublic ?? false };
}

export async function reportAction(orgId: string, campaignId: string, action: "create" | "rotate" | "disable") {
  const c = await db.campaign.findFirst({ where: { id: campaignId, orgId }, select: { id: true, report: true } });
  if (!c) return null;
  if (action === "disable") {
    if (!c.report) return { token: null, isPublic: false };
    const r = await db.report.update({ where: { campaignId }, data: { isPublic: false, shareToken: null } });
    return { token: r.shareToken, isPublic: r.isPublic };
  }
  if (action === "create" && c.report?.shareToken && c.report.isPublic) return { token: c.report.shareToken, isPublic: true };
  const token = newToken();
  const r = await db.report.upsert({
    where: { campaignId },
    create: { campaignId, shareToken: token, isPublic: true },
    update: { shareToken: token, isPublic: true },
  });
  return { token: r.shareToken, isPublic: r.isPublic };
}

/** Public lookup: only enabled, current tokens resolve. */
export async function getPublicReport(token: string) {
  if (!token) return null;
  const r = await db.report.findUnique({ where: { shareToken: token } });
  if (!r || !r.isPublic) return null;
  const campaign = await db.campaign.findUnique({ where: { id: r.campaignId }, select: { orgId: true } });
  if (!campaign) return null;
  const built = await buildCampaignReport(campaign.orgId, r.campaignId);
  if (!built) return null;
  const org = await db.org.findUnique({ where: { id: campaign.orgId }, select: { name: true } });
  return { ...built, orgName: org?.name ?? "", updatedAt: r.updatedAt.toISOString() };
}

export async function listReports(orgId: string) {
  const campaigns = await loadCampaigns(orgId);
  return campaigns.map((c) => ({
    id: c.id, name: c.name, status: c.status, budget: c.budget,
    shared: !!(c.report?.isPublic && c.report.shareToken), token: c.report?.isPublic ? c.report.shareToken : null,
    kpis: computeReport(rowsFor(c)).kpis,
  }));
}
