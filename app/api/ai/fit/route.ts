import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/session";
import { scoreFit } from "@/lib/ai/fit";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = z.object({ creatorId: z.string(), campaignId: z.string() }).safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "creatorId and campaignId are required" }, { status: 400 });
  const fit = await scoreFit(session.org.id, body.data.creatorId, body.data.campaignId);
  if (!fit) return NextResponse.json({ error: "Creator or campaign not found" }, { status: 404 });
  return NextResponse.json(fit);
}
