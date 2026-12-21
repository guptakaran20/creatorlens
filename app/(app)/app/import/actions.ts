"use server";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import { importCreators, parseNdjson } from "@/lib/services/import";

export type UploadState = { ok: boolean; message: string } | null;

export async function uploadNdjson(_prev: UploadState, form: FormData): Promise<UploadState> {
  if (!(await getSession())) return { ok: false, message: "Not signed in" };
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Choose an .ndjson file" };
  if (file.size > 5_000_000) return { ok: false, message: "File too large (5 MB max)" };
  const records = parseNdjson(await file.text());
  if (!records.length) return { ok: false, message: "No records found" };
  const r = await importCreators(records, `upload:${file.name}`.slice(0, 80));
  revalidatePath("/app/import");
  return { ok: r.errors === 0, message: `${r.received} received, ${r.created} created, ${r.updated} updated, ${r.errors} errors` };
}
