import { NextResponse } from "next/server";
import { z } from "zod";
import { searchCreators, SORTS } from "@/lib/services/creators";
import { err } from "@/lib/api/util";

const num = z.coerce.number().finite();
const Q = z.object({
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

export async function GET(req: Request) {
  const raw = Object.fromEntries(new URL(req.url).searchParams);
  const p = Q.safeParse(raw);
  if (!p.success) return err(p.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "));
  const { niches, hasContact, ...rest } = p.data;
  const r = await searchCreators({ ...rest, niches: niches?.split(",").filter(Boolean), hasContact: !!hasContact });
  return NextResponse.json(r);
}
