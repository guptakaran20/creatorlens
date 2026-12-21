import { NextResponse } from "next/server";
import { z } from "zod";
import { addCampaignCreators } from "@/lib/services/campaigns";
import { err, parseBody, requireSession } from "@/lib/api/util";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const s = await requireSession();
  if (!s) return err("Unauthorized", 401);
  const b = await parseBody(req, z.object({ creatorIds: z.array(z.string()).min(1).max(200) }));
  if ("error" in b) return b.error;
  const r = await addCampaignCreators(s.org.id, (await ctx.params).id, b.data.creatorIds);
  return r ? NextResponse.json(r, { status: 201 }) : err("Campaign not found", 404);
}
