import { NextResponse } from "next/server";
import { z } from "zod";
import { buildCampaignReport, reportAction } from "@/lib/services/reports";
import { err, parseBody, requireSession } from "@/lib/api/util";

type Ctx = { params: Promise<{ id: string }> };
export async function GET(_: Request, ctx: Ctx) {
  const s = await requireSession();
  if (!s) return err("Unauthorized", 401);
  const r = await buildCampaignReport(s.org.id, (await ctx.params).id);
  return r ? NextResponse.json(r) : err("Campaign not found", 404);
}
export async function POST(req: Request, ctx: Ctx) {
  const s = await requireSession();
  if (!s) return err("Unauthorized", 401);
  const b = await parseBody(req, z.object({ action: z.enum(["create", "rotate", "disable"]) }));
  if ("error" in b) return b.error;
  const r = await reportAction(s.org.id, (await ctx.params).id, b.data.action);
  return r ? NextResponse.json(r) : err("Campaign not found", 404);
}
