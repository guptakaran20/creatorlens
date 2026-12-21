import { NextResponse } from "next/server";
import { z } from "zod";
import { createCampaign, listCampaigns } from "@/lib/services/campaigns";
import { err, parseBody, requireSession } from "@/lib/api/util";

export async function GET() {
  const s = await requireSession();
  if (!s) return err("Unauthorized", 401);
  return NextResponse.json({ items: await listCampaigns(s.org.id) });
}
export async function POST(req: Request) {
  const s = await requireSession();
  if (!s) return err("Unauthorized", 401);
  const b = await parseBody(req, z.object({
    name: z.string().trim().min(1).max(120), brief: z.string().trim().max(4000).default(""),
    goal: z.enum(["awareness", "consideration", "conversion"]).optional(), budget: z.number().int().min(0).optional(),
    start: z.string().nullish(), end: z.string().nullish(), niches: z.array(z.string()).optional(), targetCities: z.array(z.string()).optional(),
  }));
  if ("error" in b) return b.error;
  return NextResponse.json(await createCampaign(s.org.id, s.user.id, b.data), { status: 201 });
}
