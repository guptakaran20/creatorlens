import Link from "next/link";
import { connection } from "next/server";
import { ArrowUpRight } from "lucide-react";
import { getSession } from "@/lib/session";
import { listSummaries } from "@/lib/services/lists";
import { Avatar, EmptyState, PlatformIcon } from "@/components/ui/misc";
import { NewListButton } from "@/components/app/ListActions";
import { PageHeader } from "@/components/app/CreatorCards";
import { Reveal } from "@/components/motion/reveal";
import { fmtCompact, fmtPriceRange } from "@/lib/format";

export const metadata = { title: "Lists" };
export const instant = false;

export default async function Page() {
  await connection();
  const s = await getSession();
  const lists = s ? await listSummaries(s.org.id) : [];
  return (
    <div className="space-y-5">
      <PageHeader title="Lists" description="Shortlists of creators to share, export or move into a campaign." actions={<NewListButton />} />
      {lists.length === 0 ? (
        <EmptyState art="list" title="No lists yet" body="Create a list, then add creators from Discover." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {lists.map((l, i) => (
            <Reveal key={l.id} delay={i * 60}>
              <Link href={`/app/lists/${l.id}`} className="lift group flex h-full flex-col rounded-card border border-zinc-200 bg-card shadow-card hover:border-zinc-400">
                <div className="flex items-start justify-between gap-3 px-5 pt-5">
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-lg font-bold text-zinc-950 transition-colors group-hover:text-lens-600">{l.name}</h2>
                    <p className="mt-0.5 font-mono text-xs tnum text-zinc-500">{l.count} creator{l.count === 1 ? "" : "s"} · {l.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                  </div>
                  <ArrowUpRight className="size-4 shrink-0 text-zinc-300 transition-[transform,color] duration-200 group-hover:-translate-y-px group-hover:translate-x-px group-hover:text-zinc-900" />
                </div>
                <div className="flex items-center justify-between gap-3 px-5 py-4">
                  {l.faces.length ? (
                    <div className="flex -space-x-1.5">
                      {l.faces.map((f) => <Avatar key={f.id} name={f.name} src={f.avatarUrl} size={30} className="ring-2 ring-white" />)}
                      {l.count > l.faces.length && <span className="grid size-[30px] place-items-center rounded-full bg-zinc-100 font-mono text-[10px] tnum text-zinc-600 ring-2 ring-white">+{l.count - l.faces.length}</span>}
                    </div>
                  ) : <span className="text-[13px] text-zinc-500">Empty. Add creators from Discover.</span>}
                  <span className="flex gap-1.5 text-zinc-400">{l.platforms.map((p) => <PlatformIcon key={p} platform={p} />)}</span>
                </div>
                <dl className="mt-auto grid grid-cols-[1fr_1fr_1.5fr] divide-x divide-zinc-200 border-t border-zinc-200">
                  <div className="px-4 py-3"><dt className="label-mono">Reach</dt><dd className="mt-1 font-mono text-[13px] tnum text-zinc-900">{l.count ? fmtCompact(l.reach) : "–"}</dd></div>
                  <div className="px-4 py-3"><dt className="label-mono">Median ER</dt><dd className="mt-1 font-mono text-[13px] tnum text-zinc-900">{l.medianEr === null ? "–" : `${l.medianEr.toFixed(1)}%`}</dd></div>
                  <div className="min-w-0 px-4 py-3" title={l.cost && l.cost.priced < l.count ? `${l.count - l.cost.priced} on request, not included` : undefined}><dt className="label-mono">Est. cost</dt><dd className="mt-1 truncate font-mono text-[13px] tnum text-zinc-900">{l.cost ? fmtPriceRange(l.cost.low, l.cost.high) : "–"}</dd></div>
                </dl>
              </Link>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
