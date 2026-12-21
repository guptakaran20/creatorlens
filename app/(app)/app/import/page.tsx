import { connection } from "next/server";
import { db } from "@/lib/db";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/misc";
import { PageHeader, TableShell, headCls, tdCls, thCls } from "@/components/app/CreatorCards";
import { THead, TH, TR, TD } from "@/components/ui/table";
import { UploadForm } from "./UploadForm";
import { TagButton } from "./TagButton";

export const metadata = { title: "Data Import" };
export const instant = false;

export default async function Page() {
  await connection();
  const [runs, untagged] = await Promise.all([
    db.importRun.findMany({ orderBy: { createdAt: "desc" }, take: 20 }),
    db.creator.findMany({ where: { dataOrigin: "public_api", aiTags: null }, select: { id: true }, take: 500 }),
  ]);
  return (
    <div className="space-y-5">
      <PageHeader title="Data Import" description="Import creators collected from public sources. Imported creators have no price data and show “On request”." />
      <Card>
        <CardHeader><CardTitle>Upload NDJSON</CardTitle></CardHeader>
        <CardBody className="space-y-2">
          <UploadForm />
          <p className="text-xs text-zinc-500">One JSON object per line. Existing creators are updated (matched on platform + externalId). Sample: samples/creators.sample.ndjson</p>
        </CardBody>
      </Card>
      <Card>
        <CardHeader><CardTitle>AI tagging</CardTitle></CardHeader>
        <CardBody className="space-y-2">
          <TagButton ids={untagged.map((c) => c.id)} />
          <p className="text-xs text-zinc-500">Tags imported creators that have none yet (niches, language, formats, brand safety). Falls back to keyword rules without an API key.</p>
        </CardBody>
      </Card>
      <Card>
        <CardHeader><CardTitle>Import runs</CardTitle></CardHeader>
        <CardBody className="p-4">
          {runs.length === 0 ? (
            <EmptyState art="generic" title="No imports yet" body="Upload a file above or run npm run import:creators." />
          ) : (
            <TableShell>
              <table className="w-full min-w-[560px] text-left text-sm">
                <THead className={headCls}><tr><TH className={thCls}>When</TH><TH className={thCls}>Source</TH><TH className={`${thCls} text-right`}>Received</TH><TH className={`${thCls} text-right`}>Created</TH><TH className={`${thCls} text-right`}>Updated</TH><TH className={`${thCls} text-right`}>Errors</TH></tr></THead>
                <tbody>
                  {runs.map((r) => (
                    <TR key={r.id}>
                      <TD className={`${tdCls} whitespace-nowrap`}>{r.createdAt.toLocaleString("en-IN")}</TD><TD className={tdCls}>{r.source}</TD>
                      <TD className={`${tdCls} text-right font-mono tnum`}>{r.received}</TD><TD className={`${tdCls} text-right font-mono tnum`}>{r.created}</TD><TD className={`${tdCls} text-right font-mono tnum`}>{r.updated}</TD>
                      <TD className={`${tdCls} text-right font-mono tnum ${r.errors ? "text-danger" : "text-zinc-400"}`}>{r.errors}</TD>
                    </TR>
                  ))}
                </tbody>
              </table>
            </TableShell>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
