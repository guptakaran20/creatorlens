import { NextResponse } from "next/server";
import { z } from "zod";
import { addPost } from "@/lib/services/campaigns";
import { err, parseBody, requireSession } from "@/lib/api/util";

const n = z.number().int().min(0).optional();
export async function POST(req: Request) {
  const s = await requireSession();
  if (!s) return err("Unauthorized", 401);
  const b = await parseBody(req, z.object({
    campaignCreatorId: z.string(), platform: z.string().optional(), url: z.string().max(500).nullish(),
    likes: n, comments: n, views: n, reach: n, shares: n, postedAt: z.string().nullish(),
  }));
  if ("error" in b) return b.error;
  const { campaignCreatorId, ...rest } = b.data;
  const p = await addPost(s.org.id, campaignCreatorId, rest);
  return p ? NextResponse.json(p, { status: 201 }) : err("Campaign creator not found", 404);
}
