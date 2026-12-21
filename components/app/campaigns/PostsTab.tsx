"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/form";
import { Table, THead, TH, TR, TD } from "@/components/ui/table";
import { EmptyState } from "@/components/ui/misc";
import { fmtNum } from "@/lib/format";
import { fmtDate } from "./kit";
import type { CcDTO } from "./types";

export function PostsTab({ campaignId, creators }: { campaignId: string; creators: CcDTO[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const posts = creators.flatMap((c) => c.posts.map((p) => ({ ...p, who: c.creator.handle })));

  async function manual(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const n = (k: string) => Number(f.get(k) || 0);
    setBusy(true);
    const r = await fetch(`/api/campaigns/${campaignId}/posts`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ campaignCreatorId: f.get("cc"), url: f.get("url") || null, likes: n("likes"), comments: n("comments"), shares: n("shares"), views: n("views"), reach: n("reach"), postedAt: f.get("postedAt") || null }),
    });
    setBusy(false);
    if (!r.ok) return void toast.error((await r.json()).error ?? "Could not add post");
    toast.success("Post added"); form.reset(); router.refresh();
  }
  async function upload(file: File) {
    const r = await fetch(`/api/campaigns/${campaignId}/posts/import`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ csv: await file.text() }) });
    const j = await r.json();
    if (!r.ok) return void toast.error(j.error ?? "Import failed");
    toast.success(`Imported ${j.imported} post${j.imported === 1 ? "" : "s"}`);
    if (j.errors.length) toast.warning(`${j.errors.length} row(s) skipped: ${j.errors[0]}`);
    router.refresh();
  }
  const num = (name: string, label: string) => <div><Label htmlFor={name}>{label}</Label><Input id={name} name={name} type="number" min={0} defaultValue={0} className="font-mono tnum" /></div>;

  const th = "border-b border-zinc-200 bg-zinc-50/60 text-xs font-normal normal-case text-zinc-500";
  const panel = "rounded-card border border-zinc-200 bg-white p-4 sm:p-5";
  return (
    <div className="space-y-6">
      <div className="grid gap-5 lg:grid-cols-5">
        <section className={panel + " lg:col-span-3"}>
          <h2 className="text-sm font-semibold text-zinc-900">Log a post</h2>
          <p className="mb-4 mt-0.5 text-[13px] text-zinc-500">Enter the numbers from the platform&apos;s insights for one live post.</p>
          <form onSubmit={manual} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div><Label htmlFor="cc">Creator</Label><Select id="cc" name="cc" required>{creators.map((c) => <option key={c.id} value={c.id}>{c.creator.name} (@{c.creator.handle})</option>)}</Select></div>
              <div><Label htmlFor="url">Post URL</Label><Input id="url" name="url" type="url" placeholder="https://" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">{num("views", "Views")}{num("reach", "Reach")}{num("likes", "Likes")}{num("comments", "Comments")}{num("shares", "Shares")}</div>
            <div className="flex flex-wrap items-end justify-between gap-3"><div className="w-44"><Label htmlFor="postedAt">Posted on</Label><Input id="postedAt" name="postedAt" type="date" /></div>
              <Button type="submit" disabled={busy || !creators.length}>{busy ? "Adding…" : "Add post"}</Button></div>
            {!creators.length && <p className="text-xs text-zinc-500">Add creators to the board first.</p>}
          </form>
        </section>
        <section className={panel + " lg:col-span-2"}>
          <h2 className="text-sm font-semibold text-zinc-900">Import from CSV</h2>
          <p className="mt-0.5 text-[13px] text-zinc-500">One row per post. A header row is required; column order doesn&apos;t matter.</p>
          <pre className="mt-3 overflow-x-auto rounded-control border border-zinc-200 bg-zinc-50 p-3 font-mono text-[11px] leading-relaxed text-zinc-700">{`handle,platform,url,views,reach,likes,comments,shares,posted_at\nasha.eats,instagram,https://…,48200,39100,3120,214,96,2026-03-14`}</pre>
          <ul className="mt-3 space-y-1 text-xs text-zinc-500">
            <li><span className="font-mono text-zinc-700">handle</span> must match a creator already on this campaign.</li>
            <li><span className="font-mono text-zinc-700">platform</span> defaults to the creator&apos;s own platform.</li>
            <li>Numbers may include commas. <span className="font-mono text-zinc-700">posted_at</span> is YYYY-MM-DD.</li>
            <li>Rows that don&apos;t match are skipped and reported.</li>
          </ul>
          <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-control border border-dashed border-zinc-300 p-3 text-[13px] font-medium text-zinc-800 transition-colors hover:border-zinc-500 hover:bg-zinc-50 focus-within:outline-2 focus-within:outline-lens-500">
            <Upload className="size-4" />Choose CSV file
            <input type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = ""; }} />
          </label>
        </section>
      </div>
      {posts.length ? (
        <Table>
          <THead className={th}><TR className="border-t-0"><TH>Creator</TH><TH>Platform</TH><TH>Posted</TH><TH className="text-right">Views</TH><TH className="text-right">Reach</TH><TH className="text-right">Likes</TH><TH className="text-right">Comments</TH><TH className="text-right">Shares</TH></TR></THead>
          <tbody>{posts.map((p) => (
            <TR key={p.id}><TD className="whitespace-nowrap">@{p.who}</TD><TD className="capitalize">{p.url ? <a className="underline decoration-zinc-300 underline-offset-2 hover:decoration-zinc-900" href={p.url} target="_blank" rel="noreferrer">{p.platform}</a> : p.platform}</TD>
              <TD className="whitespace-nowrap font-mono text-xs tnum text-zinc-500">{fmtDate(p.postedAt) ?? "–"}</TD>
              {[p.views, p.reach, p.likes, p.comments, p.shares].map((v, i) => <TD key={i} className="text-right font-mono tnum">{fmtNum(v)}</TD>)}</TR>
          ))}</tbody>
        </Table>
      ) : <EmptyState art="chart" title="No posts yet" body="Log a post above or import a CSV. The report fills in as soon as there is data." />}
    </div>
  );
}
