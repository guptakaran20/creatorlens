import { NextResponse } from "next/server";
import { searchCreators } from "@/lib/services/creators";
import { parseCreatorQuery } from "@/lib/api/creator-query";
import { err } from "@/lib/api/util";

export async function GET(req: Request) {
  const p = parseCreatorQuery(req.url);
  if ("error" in p) return err(p.error);
  return NextResponse.json(await searchCreators(p.filters));
}
