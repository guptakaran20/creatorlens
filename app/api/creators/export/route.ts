import { searchCreators } from "@/lib/services/creators";
import { parseCreatorQuery } from "@/lib/api/creator-query";
import { csvEscape } from "@/lib/services/lists";
import { err, requireSession } from "@/lib/api/util";

const EXPORT_LIMIT = 1000;

/** CSV of the current Discover result set (same filters and sort), capped at 1,000 rows. */
export async function GET(req: Request) {
  const s = await requireSession();
  if (!s) return err("Unauthorized", 401);
  const p = parseCreatorQuery(req.url);
  if ("error" in p) return err(p.error);
  const r = await searchCreators({ ...p.filters, page: 1, pageSize: EXPORT_LIMIT });
  const head = ["name", "handle", "platform", "city", "niches", "followers", "engagement_rate", "avg_views", "price_min", "price_max", "data_origin", "contact_email", "contact_source", "profile_url"];
  const base = new URL(req.url).origin;
  const rows = r.items.map((c) =>
    [c.name, c.handle, c.platform, c.city, c.niches.split(",").join("; "), c.followers, c.engagementRate, c.avgViews, c.priceMin, c.priceMax, c.dataOrigin, c.contactEmail, c.contactSourceUrl, `${base}/app/creators/${c.id}`].map(csvEscape).join(","),
  );
  const stamp = new Date().toISOString().slice(0, 10);
  return new Response([head.join(","), ...rows].join("\n"), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="creatorlens-discover-${stamp}.csv"`,
      "x-total-count": String(r.total),
    },
  });
}
