import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/session";
import { TONES, draftOutreach } from "@/lib/ai/outreach";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = z
    .object({ campaignCreatorId: z.string(), tone: z.enum(TONES).optional() })
    .safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "campaignCreatorId is required" }, { status: 400 });
  const out = await draftOutreach(session.org.id, body.data.campaignCreatorId, body.data.tone);
  if (!out) return NextResponse.json({ error: "Campaign creator not found" }, { status: 404 });
  return NextResponse.json(out);
}
