import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

export const PAGE_SIZE = 24;
export const SORTS = ["followers", "engagement", "price", "recent"] as const;
export type Sort = (typeof SORTS)[number];

export type CreatorFilters = {
  q?: string;
  platform?: string;
  platforms?: string[];
  cities?: string[];
  niches?: string[];
  followersMin?: number;
  followersMax?: number;
  erMin?: number;
  city?: string;
  priceMax?: number;
  origin?: "synthetic" | "public_api";
  hasContact?: boolean;
  keywords?: string[];
  sort?: Sort;
  page?: number;
  pageSize?: number;
};

export function buildWhere(f: CreatorFilters): Prisma.CreatorWhereInput {
  const and: Prisma.CreatorWhereInput[] = [];
  if (f.q) and.push({ OR: [{ name: { contains: f.q, mode: "insensitive" } }, { handle: { contains: f.q, mode: "insensitive" } }] });
  if (f.platform) and.push({ platform: f.platform });
  if (f.platforms?.length) and.push({ platform: { in: f.platforms } });
  if (f.cities?.length) and.push({ city: { in: f.cities } });
  if (f.niches?.length) and.push({ OR: f.niches.map((n) => ({ niches: { contains: n, mode: "insensitive" } })) });
  if (f.followersMin !== undefined || f.followersMax !== undefined)
    and.push({ followers: { ...(f.followersMin !== undefined && { gte: f.followersMin }), ...(f.followersMax !== undefined && { lte: f.followersMax }) } });
  if (f.erMin !== undefined) and.push({ engagementRate: { gte: f.erMin } });
  if (f.city) and.push({ city: f.city });
  if (f.priceMax !== undefined) and.push({ priceMin: { lte: f.priceMax } });
  if (f.origin) and.push({ dataOrigin: f.origin });
  if (f.hasContact) and.push({ contactEmail: { not: null } });
  for (const k of f.keywords ?? []) and.push({ OR: [{ bio: { contains: k, mode: "insensitive" } }, { name: { contains: k, mode: "insensitive" } }, { niches: { contains: k, mode: "insensitive" } }] });
  return and.length ? { AND: and } : {};
}

const orderBy = (s: Sort = "followers"): Prisma.CreatorOrderByWithRelationInput =>
  s === "engagement" ? { engagementRate: "desc" } : s === "price" ? { priceMin: "asc" } : s === "recent" ? { createdAt: "desc" } : { followers: "desc" };

export async function searchCreators(f: CreatorFilters) {
  const where = buildWhere(f);
  const pageSize = f.pageSize ?? PAGE_SIZE;
  const page = Math.max(1, f.page ?? 1);
  const [total, items] = await Promise.all([
    db.creator.count({ where }),
    db.creator.findMany({ where, orderBy: [orderBy(f.sort), { id: "asc" }], skip: (page - 1) * pageSize, take: pageSize }),
  ]);
  return { total, page, pageSize, pages: Math.max(1, Math.ceil(total / pageSize)), items };
}

export async function getCreator(idOrHandle: string, by: "id" | "handle" = "id") {
  return db.creator.findUnique({
    where: by === "id" ? { id: idOrHandle } : { handle: idOrHandle },
    include: { snapshots: { orderBy: { date: "asc" } }, socials: true, audience: true },
  });
}

/**
 * Similar creators, best match first. Tiers relax step by step until the limit is met:
 * same platform + niche + followers ±50%, then any platform within 0.25×–4×, then the niche at any size.
 */
export async function similarCreators(id: string, limit = 6) {
  const c = await db.creator.findUnique({ where: { id } });
  if (!c) return [];
  const niches = c.niches.split(",").filter(Boolean);
  const niche: Prisma.CreatorWhereInput = niches.length ? { OR: niches.map((n) => ({ niches: { contains: n, mode: "insensitive" } })) } : {};
  const band = (lo: number, hi: number): Prisma.CreatorWhereInput => ({ followers: { gte: Math.round(c.followers * lo), lte: Math.round(c.followers * hi) } });
  const tiers: Prisma.CreatorWhereInput[] = [
    { platform: c.platform, ...band(0.5, 1.5), ...niche },
    { ...band(0.25, 4), ...niche },
    niche,
  ];
  const out: Awaited<ReturnType<typeof db.creator.findMany>> = [];
  for (const where of tiers) {
    if (out.length >= limit) break;
    const more = await db.creator.findMany({
      where: { AND: [where, { id: { notIn: [id, ...out.map((x) => x.id)] } }] },
      orderBy: { engagementRate: "desc" },
      take: limit - out.length,
    });
    out.push(...more);
  }
  return out;
}

export async function getSnapshots(id: string) {
  return db.creatorMetricSnapshot.findMany({ where: { creatorId: id }, orderBy: { date: "asc" } });
}

export function parseAudience(a: { gender: string; ageBands: string; topCities: string; topCountries: string; isEstimated: boolean } | null) {
  if (!a) return null;
  try {
    return {
      gender: JSON.parse(a.gender) as { female: number; male: number; other: number },
      ageBands: JSON.parse(a.ageBands) as { label: string; pct: number }[],
      topCities: JSON.parse(a.topCities) as { city: string; pct: number }[],
      topCountries: JSON.parse(a.topCountries) as { country: string; pct: number }[],
      isEstimated: a.isEstimated,
    };
  } catch {
    return null;
  }
}
