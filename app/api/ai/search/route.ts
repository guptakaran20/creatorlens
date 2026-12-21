import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/session";
import { aiSearch, searchWithFilters, FiltersSchema } from "@/lib/ai/search";

const Body = z.object({ query: z.string().min(1).max(300), filters: FiltersSchema.shape.filters.optional() });

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "query is required" }, { status: 400 });
  // Edited chips: re-run the structured filters directly, no model call.
  if (body.data.filters) return NextResponse.json({ ...(await searchWithFilters(body.data.filters)), explanation: "Filters edited manually.", source: "heuristic" });
  return NextResponse.json(await aiSearch(session.org.id, body.data.query));
}
