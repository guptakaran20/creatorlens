import { NextResponse } from "next/server";
import { getSnapshots } from "@/lib/services/creators";

export async function GET(_: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  return NextResponse.json({ items: await getSnapshots(id) });
}
