import { connection } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/app/CreatorCards";
import { Input, Label } from "@/components/ui/form";
import { ButtonLink } from "@/components/ui/button";
import { Upload } from "lucide-react";
import { fmtNum } from "@/lib/format";

export const metadata = { title: "Settings" };
export const instant = false;

export default async function Page() {
  await connection();
  const s = await getSession();
  const orgId = s?.org.id ?? "";
  const hasKey = !!process.env.ANTHROPIC_API_KEY;
  const cap = Number(process.env.AI_DAILY_CAP) || 200;
  const day = new Date(); day.setHours(0, 0, 0, 0);
  const [today, total, origins, contacts, lastImport, freshest] = await Promise.all([
    db.aiCache.count({ where: { orgId, createdAt: { gte: day } } }),
    db.aiCache.count({ where: { orgId } }),
    db.creator.groupBy({ by: ["dataOrigin"], _count: { _all: true } }),
    db.creator.count({ where: { contactEmail: { not: null } } }),
    db.importRun.findFirst({ orderBy: { createdAt: "desc" } }),
    db.creator.findFirst({ where: { lastFetchedAt: { not: null } }, orderBy: { lastFetchedAt: "desc" }, select: { lastFetchedAt: true } }),
  ]);
  const byOrigin = Object.fromEntries(origins.map((o) => [o.dataOrigin, o._count._all]));
  const indexed = origins.reduce((n, o) => n + o._count._all, 0);
  const synthetic = byOrigin.synthetic ?? 0;
  const publicSrc = indexed - synthetic;
  const when = (d: Date | null | undefined) => (d ? d.toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) : "Never");
  const pct = Math.min(100, Math.round((today / cap) * 100));
  return (
    <div className="max-w-3xl space-y-5">
      <PageHeader title="Settings" description="Workspace details, data sources and AI usage." />
      <Card>
        <CardHeader><CardTitle>Workspace</CardTitle></CardHeader>
        <CardBody className="grid gap-4 sm:grid-cols-2">
          <div><Label htmlFor="org">Organization</Label><Input id="org" value={s?.org.name ?? ""} readOnly /></div>
          <div><Label htmlFor="em">Signed in as</Label><Input id="em" value={s?.user.email ?? ""} readOnly /></div>
          <p className="text-xs text-zinc-500 sm:col-span-2">This demo runs with a single seeded workspace, so these fields are read-only.</p>
        </CardBody>
      </Card>
      <Card>
        <CardHeader><CardTitle>Creator data</CardTitle><ButtonLink href="/app/import" variant="secondary" size="sm"><Upload className="size-4" />Import</ButtonLink></CardHeader>
        <CardBody className="space-y-4 text-sm">
          <div>
            <div className="mb-1.5 flex justify-between text-xs text-zinc-500"><span>Index by origin</span><span className="font-mono tnum">{fmtNum(indexed)} creators</span></div>
            <div className="flex h-1.5 gap-px overflow-hidden rounded-full bg-zinc-100" role="img" aria-label={`${synthetic} synthetic, ${publicSrc} from public sources`}>
              {indexed > 0 && <><div className="bg-zinc-300" style={{ flexGrow: synthetic }} /><div className="bg-lens-500" style={{ flexGrow: publicSrc }} /></>}
            </div>
            <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-zinc-600">
              <li className="inline-flex items-center gap-1.5"><span className="size-2 rounded-[2px] bg-zinc-300" />Synthetic demo <span className="font-mono tnum text-zinc-900">{fmtNum(synthetic)}</span></li>
              <li className="inline-flex items-center gap-1.5"><span className="size-2 rounded-[2px] bg-lens-500" />Public sources <span className="font-mono tnum text-zinc-900">{fmtNum(publicSrc)}</span></li>
            </ul>
          </div>
          <dl className="grid gap-px overflow-hidden rounded-control border border-zinc-200 bg-zinc-200 sm:grid-cols-3">
            <div className="bg-white px-3.5 py-3"><dt className="label-mono">With contact</dt><dd className="mt-1 font-mono text-[15px] tnum">{fmtNum(contacts)}</dd></div>
            <div className="bg-white px-3.5 py-3"><dt className="label-mono">Last import</dt><dd className="mt-1 text-[13px] text-zinc-900">{when(lastImport?.createdAt)}</dd>{lastImport && <p className="mt-0.5 font-mono text-[11px] tnum text-zinc-500">+{lastImport.created} new · {lastImport.updated} updated{lastImport.errors ? ` · ${lastImport.errors} errors` : ""}</p>}</div>
            <div className="bg-white px-3.5 py-3"><dt className="label-mono">Freshest record</dt><dd className="mt-1 text-[13px] text-zinc-900">{when(freshest?.lastFetchedAt)}</dd></div>
          </dl>
          <p className="text-xs text-zinc-500">Public records come only from official APIs and creators&apos; own sites, and keep their source URL. Audience splits are modelled estimates.</p>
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
