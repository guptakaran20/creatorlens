import { NextResponse } from "next/server";
import { z } from "zod";
import { getCampaign, updateCampaign } from "@/lib/services/campaigns";
import { err, parseBody, requireSession } from "@/lib/api/util";

type Ctx = { params: Promise<{ id: string }> };
export async function GET(_: Request, ctx: Ctx) {
  const s = await requireSession();
  if (!s) return err("Unauthorized", 401);
  const c = await getCampaign(s.org.id, (await ctx.params).id);
  return c ? NextResponse.json(c) : err("Campaign not found", 404);
}
export async function PATCH(req: Request, ctx: Ctx) {
  const s = await requireSession();
  if (!s) return err("Unauthorized", 401);
  const b = await parseBody(req, z.object({
    name: z.string().trim().min(1).max(120).optional(), brief: z.string().max(4000).optional(),
    goal: z.enum(["awareness", "consideration", "conversion"]).optional(), budget: z.number().int().min(0).optional(),
    status: z.enum(["draft", "active", "done"]).optional(), start: z.string().nullish(), end: z.string().nullish(),
    niches: z.array(z.string()).optional(), targetCities: z.array(z.string()).optional(),
  }));
  if ("error" in b) return b.error;
  return (await updateCampaign(s.org.id, (await ctx.params).id, b.data)) ? NextResponse.json({ ok: true }) : err("Campaign not found", 404);
}
