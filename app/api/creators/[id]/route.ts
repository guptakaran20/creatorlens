import { NextResponse } from "next/server";
import { getCreator, parseAudience } from "@/lib/services/creators";
import { err } from "@/lib/api/util";

export async function GET(_: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const c = await getCreator(id);
  if (!c) return err("Creator not found", 404);
  return NextResponse.json({ ...c, audience: parseAudience(c.audience) });
}
