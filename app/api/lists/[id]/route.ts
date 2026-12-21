import { NextResponse } from "next/server";
import { z } from "zod";
import { deleteList, getList, renameList } from "@/lib/services/lists";
import { err, parseBody, requireSession } from "@/lib/api/util";

type Ctx = { params: Promise<{ id: string }> };
export async function GET(_: Request, ctx: Ctx) {
  const s = await requireSession();
  if (!s) return err("Unauthorized", 401);
  const l = await getList(s.org.id, (await ctx.params).id);
  return l ? NextResponse.json(l) : err("List not found", 404);
}
export async function PATCH(req: Request, ctx: Ctx) {
  const s = await requireSession();
  if (!s) return err("Unauthorized", 401);
  const b = await parseBody(req, z.object({ name: z.string().trim().min(1).max(80) }));
  if ("error" in b) return b.error;
  return (await renameList(s.org.id, (await ctx.params).id, b.data.name)) ? NextResponse.json({ ok: true }) : err("List not found", 404);
}
export async function DELETE(_: Request, ctx: Ctx) {
  const s = await requireSession();
  if (!s) return err("Unauthorized", 401);
  return (await deleteList(s.org.id, (await ctx.params).id)) ? NextResponse.json({ ok: true }) : err("List not found", 404);
}
