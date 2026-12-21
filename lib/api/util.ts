import "server-only";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/session";

export const err = (error: string, status = 400) => NextResponse.json({ error }, { status });
export async function requireSession() {
  const s = await getSession();
  return s;
}
export async function parseBody<T extends z.ZodType>(req: Request, schema: T): Promise<{ data: z.infer<T> } | { error: NextResponse }> {
  let json: unknown;
  try { json = await req.json(); } catch { return { error: err("Invalid JSON body") }; }
  const r = schema.safeParse(json);
  if (!r.success) return { error: err(r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")) };
  return { data: r.data };
}
