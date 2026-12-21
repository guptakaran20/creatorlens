import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, Download, GitCompare } from "lucide-react";
import { getSession } from "@/lib/session";
import { getList } from "@/lib/services/lists";
import { db } from "@/lib/db";
import { ButtonLink, buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/misc";
import { TD, TH, THead, TR } from "@/components/ui/table";
import { fmtCompact } from "@/lib/format";
import { DeleteListButton, ItemNote, RemoveItem, RenameList } from "@/components/app/ListActions";
import { CreatorIdentity, NicheCell, OriginBadge, PageHeader, TableShell, headCls, priceShort, tdCls, thCls } from "@/components/app/CreatorCards";
import { MoveToCampaign } from "@/components/app/MoveToCampaign";

export const metadata = { title: "List" };
export const instant = false;

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const s = await getSession();
  if (!s) notFound();
  const list = await getList(s.org.id, id);
  if (!list) notFound();
  const campaigns = await db.campaign.findMany({ where: { orgId: s.org.id }, select: { id: true, name: true }, orderBy: { createdAt: "desc" } });
  const ids = list.items.map((i) => i.creatorId);

  return (
    <div className="space-y-5">
      <Link href="/app/lists" className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900"><ArrowLeft className="size-4" />Lists</Link>
      <PageHeader
        titleSlot={<RenameList id={list.id} name={list.name} />}
        description={<><span className="font-mono tnum">{list.items.length}</span> creator{list.items.length === 1 ? "" : "s"}</>}
        actions={<>
          {ids.length >= 2 && <ButtonLink variant="secondary" href={`/app/compare?ids=${ids.slice(0, 4).join(",")}`}><GitCompare className="size-4" />Compare</ButtonLink>}
          <MoveToCampaign creatorIds={ids} campaigns={campaigns} />
          <a href={`/api/lists/${list.id}/export`} className={buttonClasses("secondary", "md")}><Download className="size-4" />Export CSV</a>
          <DeleteListButton id={list.id} redirect />
        </>}
      />
      {list.items.length === 0 ? (
        <EmptyState art="list" title="This list is empty" body="Select creators in Discover and use Add to list." action={<ButtonLink href="/app/discover">Go to Discover</ButtonLink>} />
      ) : (
        <TableShell>
          <table className="w-full min-w-[820px] text-left text-sm">
            <THead className={headCls}><tr><TH className={thCls}>Creator</TH><TH className={thCls}>Niche</TH><TH className={`${thCls} text-right`}>Followers</TH><TH className={`${thCls} text-right`}>ER</TH><TH className={`${thCls} text-right`}>Price</TH><TH className={thCls}>Data</TH><TH className={thCls}>Note</TH><TH className="w-10" /></tr></THead>
            <tbody>
              {list.items.map(({ creator: c, note }) => (
                <TR key={c.id}>
                  <TD className={`${tdCls} max-w-[15rem]`}><CreatorIdentity c={c} href={`/app/creators/${c.id}`} /></TD>
                  <TD className={tdCls}><NicheCell niches={c.niches} /></TD>
                  <TD className={`${tdCls} text-right font-mono tnum`}>{fmtCompact(c.followers)}</TD>
                  <TD className={`${tdCls} text-right font-mono tnum`}>{c.engagementRate.toFixed(2)}%</TD>
                  <TD className={`${tdCls} whitespace-nowrap text-right font-mono tnum text-zinc-600`}>{priceShort(c)}</TD>
                  <TD className={tdCls}><OriginBadge origin={c.dataOrigin} /></TD>
                  <TD className={tdCls}><ItemNote listId={list.id} creatorId={c.id} note={note ?? ""} /></TD>
                  <TD className={tdCls}><RemoveItem listId={list.id} creatorId={c.id} /></TD>
                </TR>
              ))}
            </tbody>
          </table>
        </TableShell>
      )}
    </div>
  );
}
