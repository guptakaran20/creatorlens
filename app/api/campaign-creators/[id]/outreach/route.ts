import { NextResponse } from "next/server";
import { z } from "zod";
import { saveOutreach } from "@/lib/services/campaigns";
import { err, parseBody, requireSession } from "@/lib/api/util";

export async function PUT(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const s = await requireSession();
  if (!s) return err("Unauthorized", 401);
  const b = await parseBody(req, z.object({
    subject: z.string().max(300), body: z.string().min(1).max(5000),
    status: z.enum(["draft", "copied", "sent", "replied"]).optional(), aiGenerated: z.boolean().optional(),
  }));
  if ("error" in b) return b.error;
  const r = await saveOutreach(s.org.id, (await ctx.params).id, b.data);
  return r ? NextResponse.json(r) : err("Campaign creator not found", 404);
}
