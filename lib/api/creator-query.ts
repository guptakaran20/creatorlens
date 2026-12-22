import "server-only";
import { z } from "zod";
import { SORTS, type CreatorFilters } from "@/lib/services/creators";

const num = z.coerce.number().finite();
export const CreatorQuery = z.object({
  q: z.string().optional(),
  platform: z.enum(["instagram", "youtube", "tiktok"]).optional(),
  niches: z.string().optional(),
  followersMin: num.optional(),
  followersMax: num.optional(),
  erMin: num.optional(),
  city: z.string().optional(),
  priceMax: num.optional(),
  origin: z.enum(["synthetic", "public_api"]).optional(),
  hasContact: z.enum(["1", "true"]).optional(),
  sort: z.enum(SORTS).optional(),
  page: z.coerce.number().int().min(1).optional(),
});

/** Parses Discover-style URL params into search filters, or returns an error message. */
export function parseCreatorQuery(url: string): { filters: CreatorFilters } | { error: string } {
  const raw = Object.fromEntries(new URL(url).searchParams);
  // Discover links carry UI-only params; ignore them rather than reject.
  delete raw.view;
  const p = CreatorQuery.safeParse(raw);
  if (!p.success) return { error: p.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
  const { niches, hasContact, ...rest } = p.data;
  return { filters: { ...rest, niches: niches?.split(",").filter(Boolean), hasContact: !!hasContact } };
}
