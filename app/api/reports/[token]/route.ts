import { NextResponse } from "next/server";
import { getPublicReport } from "@/lib/services/reports";
import { err } from "@/lib/api/util";

export async function GET(_: Request, ctx: { params: Promise<{ token: string }> }) {
  const r = await getPublicReport((await ctx.params).token);
  return r ? NextResponse.json(r) : err("Report not found", 404);
}
