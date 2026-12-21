import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { importCreators, parseNdjson } from "@/lib/services/import";

function authorized(req: Request) {
  const token = process.env.IMPORT_TOKEN;
  if (!token) return false;
  const got = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const a = Buffer.from(got), b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  if (!authorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const text = await req.text();
  let records: unknown[];
  try {
    const j = JSON.parse(text);
    records = Array.isArray(j) ? j : [j];
  } catch {
    records = parseNdjson(text);
  }
  if (!records.length) return NextResponse.json({ error: "No records" }, { status: 400 });
  if (records.length > 5000) return NextResponse.json({ error: "Max 5000 records per request" }, { status: 400 });
  return NextResponse.json(await importCreators(records, "api"));
}
