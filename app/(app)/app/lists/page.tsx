import Link from "next/link";
import { connection } from "next/server";
import { getSession } from "@/lib/session";
import { listsForOrg } from "@/lib/services/lists";
import { EmptyState } from "@/components/ui/misc";
import { TD, TH, THead, TR } from "@/components/ui/table";
import { NewListButton } from "@/components/app/ListActions";
import { PageHeader, TableShell, headCls, tdCls, thCls } from "@/components/app/CreatorCards";

export const metadata = { title: "Lists" };
export const instant = false;

export default async function Page() {
  await connection();
  const s = await getSession();
  const lists = s ? await listsForOrg(s.org.id) : [];
  return (
    <div className="space-y-5">
      <PageHeader title="Lists" description="Shortlists of creators to share, export or move into a campaign." actions={<NewListButton />} />
      {lists.length === 0 ? (
        <EmptyState art="list" title="No lists yet" body="Create a list, then add creators from Discover." />
      ) : (
        <TableShell>
          <table className="w-full min-w-[480px] text-left text-sm">
            <THead className={headCls}><tr><TH className={thCls}>Name</TH><TH className={`${thCls} text-right`}>Creators</TH><TH className={`${thCls} text-right`}>Created</TH></tr></THead>
            <tbody>
              {lists.map((l) => (
                <TR key={l.id}>
                  <TD className={tdCls}><Link href={`/app/lists/${l.id}`} className="block font-medium hover:text-lens-600">{l.name}</Link></TD>
                  <TD className={`${tdCls} text-right font-mono tnum`}>{l._count.items}</TD>
                  <TD className={`${tdCls} whitespace-nowrap text-right font-mono text-xs tnum text-zinc-500`}>{l.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</TD>
                </TR>
              ))}
            </tbody>
          </table>
        </TableShell>
      )}
    </div>
  );
}
