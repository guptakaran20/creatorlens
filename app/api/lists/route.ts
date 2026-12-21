import { NextResponse } from "next/server";
import { z } from "zod";
import { createList, listsForOrg } from "@/lib/services/lists";
import { err, parseBody, requireSession } from "@/lib/api/util";

export async function GET() {
  const s = await requireSession();
  if (!s) return err("Unauthorized", 401);
  return NextResponse.json({ items: await listsForOrg(s.org.id) });
}
export async function POST(req: Request) {
  const s = await requireSession();
  if (!s) return err("Unauthorized", 401);
  const b = await parseBody(req, z.object({ name: z.string().trim().min(1).max(80), creatorIds: z.array(z.string()).max(500).optional() }));
  if ("error" in b) return b.error;
  const list = await createList(s.org.id, s.user.id, b.data.name);
  if (b.data.creatorIds?.length) {
    const { addItems } = await import("@/lib/services/lists");
    await addItems(s.org.id, list.id, b.data.creatorIds);
  }
  return NextResponse.json(list, { status: 201 });
}
