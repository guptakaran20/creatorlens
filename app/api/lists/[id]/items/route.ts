import { NextResponse } from "next/server";
import { z } from "zod";
import { addItems, removeItem, updateNote } from "@/lib/services/lists";
import { err, parseBody, requireSession } from "@/lib/api/util";

type Ctx = { params: Promise<{ id: string }> };
export async function POST(req: Request, ctx: Ctx) {
  const s = await requireSession();
  if (!s) return err("Unauthorized", 401);
  const b = await parseBody(req, z.object({ creatorIds: z.array(z.string()).min(1).max(500) }));
  if ("error" in b) return b.error;
  const r = await addItems(s.org.id, (await ctx.params).id, b.data.creatorIds);
  return r ? NextResponse.json(r) : err("List not found", 404);
}
export async function PATCH(req: Request, ctx: Ctx) {
  const s = await requireSession();
  if (!s) return err("Unauthorized", 401);
  const b = await parseBody(req, z.object({ creatorId: z.string(), note: z.string().max(500) }));
  if ("error" in b) return b.error;
  return (await updateNote(s.org.id, (await ctx.params).id, b.data.creatorId, b.data.note)) ? NextResponse.json({ ok: true }) : err("List not found", 404);
}
export async function DELETE(req: Request, ctx: Ctx) {
  const s = await requireSession();
  if (!s) return err("Unauthorized", 401);
  const b = await parseBody(req, z.object({ creatorId: z.string() }));
  if ("error" in b) return b.error;
  return (await removeItem(s.org.id, (await ctx.params).id, b.data.creatorId)) ? NextResponse.json({ ok: true }) : err("List not found", 404);
}
