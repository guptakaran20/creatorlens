import { NextResponse } from "next/server";
import { z } from "zod";
import { importPostsCsv } from "@/lib/services/campaigns";
import { err, parseBody, requireSession } from "@/lib/api/util";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const s = await requireSession();
  if (!s) return err("Unauthorized", 401);
  const b = await parseBody(req, z.object({ csv: z.string().min(1).max(2_000_000) }));
  if ("error" in b) return b.error;
  const r = await importPostsCsv(s.org.id, (await ctx.params).id, b.data.csv);
  return r ? NextResponse.json(r) : err("Campaign not found", 404);
}
