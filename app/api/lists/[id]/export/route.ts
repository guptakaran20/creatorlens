import { listCsv } from "@/lib/services/lists";
import { err, requireSession } from "@/lib/api/util";

export async function GET(_: Request, ctx: { params: Promise<{ id: string }> }) {
  const s = await requireSession();
  if (!s) return err("Unauthorized", 401);
  const r = await listCsv(s.org.id, (await ctx.params).id);
  if (!r) return err("List not found", 404);
  const file = r.name.replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "list";
  return new Response(r.csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="${file}.csv"` } });
}
