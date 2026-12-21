import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getList } from "@/lib/services/lists";
import { err, parseBody, requireSession } from "@/lib/api/util";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const s = await requireSession();
  if (!s) return err("Unauthorized", 401);
  const b = await parseBody(req, z.object({ campaignId: z.string() }));
  if ("error" in b) return b.error;
  const list = await getList(s.org.id, (await ctx.params).id);
  if (!list) return err("List not found", 404);
  const camp = await db.campaign.findFirst({ where: { id: b.data.campaignId, orgId: s.org.id }, select: { id: true } });
  if (!camp) return err("Campaign not found", 404);
  const existing = await db.campaignCreator.findMany({ where: { campaignId: camp.id }, select: { creatorId: true } });
  const have = new Set(existing.map((e) => e.creatorId));
  const fresh = list.items.filter((i) => !have.has(i.creatorId));
  if (fresh.length) {
    await db.campaignCreator.createMany({
      data: fresh.map((i, n) => ({ campaignId: camp.id, creatorId: i.creatorId, status: "shortlisted", fee: i.creator.priceMin, position: n })),
    });
  }
  return NextResponse.json({ added: fresh.length, skipped: list.items.length - fresh.length });
}
