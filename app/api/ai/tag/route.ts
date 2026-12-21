import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/session";
import { tagCreators } from "@/lib/ai/tag";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = z.object({ creatorIds: z.array(z.string()).min(1).max(100) }).safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "1-100 creatorIds are required" }, { status: 400 });
  return NextResponse.json(await tagCreators(session.org.id, body.data.creatorIds));
}
