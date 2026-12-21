import { connection } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/app/CreatorCards";
import { Input, Label } from "@/components/ui/form";

export const metadata = { title: "Settings" };
export const instant = false;

export default async function Page() {
  await connection();
  const s = await getSession();
  const orgId = s?.org.id ?? "";
  const hasKey = !!process.env.ANTHROPIC_API_KEY;
  const cap = Number(process.env.AI_DAILY_CAP) || 200;
  const day = new Date(); day.setHours(0, 0, 0, 0);
  const [today, total] = await Promise.all([
    db.aiCache.count({ where: { orgId, createdAt: { gte: day } } }),
    db.aiCache.count({ where: { orgId } }),
  ]);
  const pct = Math.min(100, Math.round((today / cap) * 100));
  return (
    <div className="max-w-3xl space-y-5">
      <PageHeader title="Settings" description="Workspace details and AI usage." />
      <Card>
        <CardHeader><CardTitle>Workspace</CardTitle></CardHeader>
        <CardBody className="grid gap-4 sm:grid-cols-2">
          <div><Label htmlFor="org">Organization</Label><Input id="org" value={s?.org.name ?? ""} readOnly /></div>
          <div><Label htmlFor="em">Signed in as</Label><Input id="em" value={s?.user.email ?? ""} readOnly /></div>
          <p className="text-xs text-zinc-500 sm:col-span-2">This demo runs with a single seeded workspace, so these fields are read-only.</p>
        </CardBody>
      </Card>
      <Card>
        <CardHeader><CardTitle>AI features</CardTitle><Badge tone={hasKey ? "success" : "warning"}>{hasKey ? "API key configured" : "No API key"}</Badge></CardHeader>
        <CardBody className="space-y-4 text-sm">
          <p className="text-zinc-600">{hasKey ? "Fit scoring, natural-language search and outreach drafts use the model API. Results are cached." : "Without an API key, AI features fall back to deterministic rule-based scoring. Set ANTHROPIC_API_KEY in the server environment to enable model calls."}</p>
          <div>
            <div className="mb-1.5 flex justify-between text-xs text-zinc-500"><span>Today&apos;s usage</span><span className="font-mono tnum">{today} / {cap}</span></div>
            <div className="h-1.5 overflow-hidden rounded-[2px] bg-zinc-100" role="progressbar" aria-valuenow={today} aria-valuemax={cap}><div className={"h-full transition-[width] " + (pct > 85 ? "bg-danger" : "bg-zinc-900")} style={{ width: `${pct}%` }} /></div>
            <p className="mt-1.5 text-xs text-zinc-500"><span className="font-mono tnum">{total}</span> cached AI results in total. The key itself is never shown or sent to the browser.</p>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
