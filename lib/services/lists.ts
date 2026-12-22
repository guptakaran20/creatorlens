import "server-only";
import { db } from "@/lib/db";

export const listsForOrg = (orgId: string) =>
  db.list.findMany({ where: { orgId }, orderBy: { createdAt: "desc" }, include: { _count: { select: { items: true } } } });

/** Lists with the figures a planner scans for: combined reach, typical engagement and the cost band. */
export async function listSummaries(orgId: string) {
  const lists = await db.list.findMany({
    where: { orgId },
    orderBy: { createdAt: "desc" },
    include: { items: { include: { creator: { select: { id: true, name: true, avatarUrl: true, followers: true, engagementRate: true, priceMin: true, priceMax: true, platform: true } } } } },
  });
  return lists.map((l) => {
    const cs = l.items.map((i) => i.creator);
    const ers = cs.map((c) => c.engagementRate).sort((a, b) => a - b);
    const mid = Math.floor(ers.length / 2);
    const medianEr = ers.length === 0 ? null : ers.length % 2 ? ers[mid] : (ers[mid - 1] + ers[mid]) / 2;
    const priced = cs.filter((c) => c.priceMin > 0);
    return {
      id: l.id, name: l.name, createdAt: l.createdAt, count: cs.length,
      reach: cs.reduce((n, c) => n + c.followers, 0),
      medianEr,
      cost: priced.length ? { low: priced.reduce((n, c) => n + c.priceMin, 0), high: priced.reduce((n, c) => n + Math.max(c.priceMin, c.priceMax), 0), priced: priced.length } : null,
      platforms: [...new Set(cs.map((c) => c.platform))],
      faces: [...cs].sort((a, b) => b.followers - a.followers).slice(0, 5).map((c) => ({ id: c.id, name: c.name, avatarUrl: c.avatarUrl })),
    };
  });
}

export const getList = (orgId: string, id: string) =>
  db.list.findFirst({ where: { id, orgId }, include: { items: { include: { creator: true }, orderBy: { id: "asc" } } } });

export async function createList(orgId: string, ownerId: string, name: string) {
  return db.list.create({ data: { name, orgId, ownerId } });
}
export async function renameList(orgId: string, id: string, name: string) {
  const r = await db.list.updateMany({ where: { id, orgId }, data: { name } });
  return r.count > 0;
}
export async function deleteList(orgId: string, id: string) {
  const r = await db.list.deleteMany({ where: { id, orgId } });
  return r.count > 0;
}
export async function addItems(orgId: string, id: string, creatorIds: string[]) {
  const list = await db.list.findFirst({ where: { id, orgId }, select: { id: true } });
  if (!list) return null;
  const valid = await db.creator.findMany({ where: { id: { in: creatorIds } }, select: { id: true } });
  const existing = await db.listItem.findMany({ where: { listId: id, creatorId: { in: valid.map((v) => v.id) } }, select: { creatorId: true } });
  const have = new Set(existing.map((e) => e.creatorId));
  const fresh = valid.filter((v) => !have.has(v.id));
  if (fresh.length) await db.listItem.createMany({ data: fresh.map((v) => ({ listId: id, creatorId: v.id })) });
  return { added: fresh.length };
}
export async function removeItem(orgId: string, id: string, creatorId: string) {
  const list = await db.list.findFirst({ where: { id, orgId }, select: { id: true } });
  if (!list) return false;
  await db.listItem.deleteMany({ where: { listId: id, creatorId } });
  return true;
}
export async function updateNote(orgId: string, id: string, creatorId: string, note: string) {
  const list = await db.list.findFirst({ where: { id, orgId }, select: { id: true } });
  if (!list) return false;
  await db.listItem.updateMany({ where: { listId: id, creatorId }, data: { note } });
  return true;
}

/** CSV cell: quotes when needed, and defuses text that a spreadsheet would run as a formula. */
export const csvEscape = (v: unknown) => {
  let s = String(v ?? "");
  if (typeof v === "string" && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export async function listCsv(orgId: string, id: string) {
  const list = await getList(orgId, id);
  if (!list) return null;
  const head = ["name", "handle", "platform", "city", "niches", "followers", "engagement_rate", "price_min", "price_max", "contact_email", "contact_source", "note"];
  const rows = list.items.map(({ creator: c, note }) =>
    [c.name, c.handle, c.platform, c.city, c.niches.split(",").join("; "), c.followers, c.engagementRate, c.priceMin, c.priceMax, c.contactEmail, c.contactSourceUrl, note].map(csvEscape).join(","),
  );
  return { name: list.name, csv: [head.join(","), ...rows].join("\n") };
}
