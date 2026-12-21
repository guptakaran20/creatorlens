import { NextResponse } from "next/server";
import { z } from "zod";
import { STATUSES, removeCampaignCreator, updateCampaignCreator } from "@/lib/services/campaigns";
import { err, parseBody, requireSession } from "@/lib/api/util";

type Ctx = { params: Promise<{ id: string }> };
export async function PATCH(req: Request, ctx: Ctx) {
  const s = await requireSession();
  if (!s) return err("Unauthorized", 401);
  const b = await parseBody(req, z.object({
    status: z.enum(STATUSES).optional(), position: z.number().int().min(0).optional(),
    fee: z.number().int().min(0).optional(), fitScore: z.number().int().min(0).max(100).optional(),
  }));
  if ("error" in b) return b.error;
  const r = await updateCampaignCreator(s.org.id, (await ctx.params).id, b.data);
  return r ? NextResponse.json(r) : err("Campaign creator not found", 404);
}
export async function DELETE(_: Request, ctx: Ctx) {
  const s = await requireSession();
  if (!s) return err("Unauthorized", 401);
  return (await removeCampaignCreator(s.org.id, (await ctx.params).id)) ? NextResponse.json({ ok: true }) : err("Campaign creator not found", 404);
}
