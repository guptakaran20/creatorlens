import { Suspense } from "react";
import { connection } from "next/server";
import { Sparkles } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/app/CreatorCards";
import { DiscoverView } from "@/components/app/DiscoverView";
import { SORTS, searchCreators, type Sort } from "@/lib/services/creators";
import { listsForOrg } from "@/lib/services/lists";
import { getSession } from "@/lib/session";

export const metadata = { title: "Discover" };
export const instant = false;

type SP = Record<string, string | string[] | undefined>;
const s = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
const n = (v: string | string[] | undefined) => { const x = s(v); if (x === undefined) return undefined; const k = Number(x); return Number.isFinite(k) ? k : undefined; };

export default async function Page({ searchParams }: { searchParams: Promise<SP> }) {
  await connection();
  const sp = await searchParams;
  const session = await getSession();
  const sort = s(sp.sort) as Sort | undefined;
  const origin = s(sp.origin);
  const [res, lists] = await Promise.all([
    searchCreators({
      q: s(sp.q), platform: s(sp.platform), niches: s(sp.niches)?.split(",").filter(Boolean),
      followersMin: n(sp.followersMin), followersMax: n(sp.followersMax), erMin: n(sp.erMin), city: s(sp.city), priceMax: n(sp.priceMax),
      origin: origin === "synthetic" || origin === "public_api" ? origin : undefined, hasContact: s(sp.hasContact) === "1",
      sort: sort && (SORTS as readonly string[]).includes(sort) ? sort : undefined, page: n(sp.page),
    }),
    session ? listsForOrg(session.org.id) : Promise.resolve([]),
  ]);
  return (
    <div className="space-y-5">
      <PageHeader title="Discover" description="Filter the creator index, shortlist into lists, or compare side by side." actions={<ButtonLink href="/app/ai" variant="secondary" size="sm"><Sparkles className="size-4" />Search in plain English</ButtonLink>} />
      <Suspense>
        <DiscoverView items={res.items} total={res.total} page={res.page} pages={res.pages} lists={lists.map((l) => ({ id: l.id, name: l.name }))} />
      </Suspense>
    </div>
  );
}
