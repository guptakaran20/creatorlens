import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { scoreFit } from "@/lib/ai/fit";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = z
    .object({ creatorIds: z.array(z.string()).min(1).max(20), campaignId: z.string() })
    .safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "1-20 creatorIds and a campaignId are required" }, { status: 400 });
  const { creatorIds, campaignId } = body.data;
  if (!(await db.campaign.findFirst({ where: { id: campaignId, orgId: session.org.id }, select: { id: true } })))
    return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
  const results: Record<string, Awaited<ReturnType<typeof scoreFit>>> = {};
  for (const id of creatorIds) results[id] = await scoreFit(session.org.id, id, campaignId);
  return NextResponse.json({ results });
}
