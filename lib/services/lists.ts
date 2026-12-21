import "server-only";
import { db } from "@/lib/db";

export const listsForOrg = (orgId: string) =>
  db.list.findMany({ where: { orgId }, orderBy: { createdAt: "desc" }, include: { _count: { select: { items: true } } } });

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

const esc = (v: unknown) => {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export async function listCsv(orgId: string, id: string) {
  const list = await getList(orgId, id);
  if (!list) return null;
  const head = ["name", "handle", "platform", "city", "niches", "followers", "engagement_rate", "price_min", "price_max", "contact_email", "contact_source", "note"];
  const rows = list.items.map(({ creator: c, note }) =>
    [c.name, c.handle, c.platform, c.city, c.niches.split(",").join("; "), c.followers, c.engagementRate, c.priceMin, c.priceMax, c.contactEmail, c.contactSourceUrl, note].map(esc).join(","),
  );
  return { name: list.name, csv: [head.join(","), ...rows].join("\n") };
}
