"use client";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { uploadNdjson, type UploadState } from "./actions";

export function UploadForm() {
  const [state, action, pending] = useActionState<UploadState, FormData>(uploadNdjson, null);
  return (
    <form action={action} className="flex flex-wrap items-center gap-3">
      <input type="file" name="file" aria-label="NDJSON file" accept=".ndjson,.jsonl,.json,text/plain" className="text-sm file:mr-3 file:rounded-control file:border file:border-zinc-200 file:bg-white file:px-3 file:py-2 file:text-sm" />
      <Button type="submit" disabled={pending}>{pending ? "Importing..." : "Upload and import"}</Button>
      {state && <p role="status" className={"text-sm " + (state.ok ? "text-zinc-900" : "text-danger")}>{state.message}</p>}
    </form>
  );
}
