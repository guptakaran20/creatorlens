import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getCreator } from "@/lib/services/creators";
import { fmtCompact, fmtRupees } from "@/lib/format";
import { SourceTag } from "../source-tag";
import { ButtonLink } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion";
import { Count } from "@/components/marketing/pages/count";
import { Initials } from "../initials";
import { GrowthChart } from "@/components/app/CreatorCharts";

export const instant = false;

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  const c = await getCreator((await params).handle, "handle");
  if (!c) return { title: "Creator not found", robots: { index: false } };
  const niches = c.niches.split(",").filter(Boolean).join(", ");
  const description = `${c.name} (@${c.handle}) is a ${niches} creator on ${c.platform}${c.city ? ` based in ${c.city}` : ""} with ${fmtCompact(c.followers)} followers and ${c.engagementRate.toFixed(2)}% engagement.${c.dataOrigin === "synthetic" ? " Synthetic demo profile." : ""}`;
  return {
    title: `${c.name} (@${c.handle}) - ${c.platform} creator`,
    description,
    alternates: { canonical: `/creators/${c.handle}` },
    openGraph: { title: `${c.name} on CreatorLens`, description, type: "profile" },
    robots: c.dataOrigin === "synthetic" ? { index: false, follow: true } : undefined,
  };
}

export default async function CreatorProfile({ params }: { params: Promise<{ handle: string }> }) {
  await connection();
  const { handle } = await params;
  const creator = await getCreator(handle, "handle");
  if (!creator) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: creator.name,
    alternateName: `@${creator.handle}`,
    description: creator.bio || undefined,
    knowsAbout: creator.niches.split(",").filter(Boolean),
    ...(creator.city && { homeLocation: { "@type": "Place", name: creator.city } }),
    interactionStatistic: { "@type": "InteractionCounter", interactionType: "https://schema.org/FollowAction", userInteractionCount: creator.followers },
  };

  const snaps = creator.snapshots.map((s) => ({ date: s.date.toISOString(), followers: s.followers, engagementRate: s.engagementRate, avgViews: s.avgViews }));
  const first = snaps[0]?.followers, last = snaps[snaps.length - 1]?.followers;
  const growth = first && last ? ((last - first) / first) * 100 : null;
  const niches = creator.niches.split(",").filter(Boolean);

  return (
    <div className="space-y-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Link href="/creators" className="label-mono link-draw hover:text-zinc-900">← All creators</Link>

      <header className="relative isolate overflow-hidden rounded-hero bg-zinc-950 text-white">
        <div aria-hidden className="dot-grid absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
        <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:gap-8 sm:p-10">
          <span className="relative">
            <Initials name={creator.name} className="size-24 rounded-hero !bg-white text-4xl !text-zinc-950 sm:size-32 sm:text-5xl" />
            <span aria-hidden className="absolute -bottom-1 -right-1 size-4 rounded-full border-[3px] border-zinc-950 bg-lens-500" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <h1 className="font-display text-[2.5rem] sm:text-6xl">{creator.name}</h1>
              <SourceTag source={creator.source} />
            </div>
            <p className="label-mono mt-3 !text-zinc-400">@{creator.handle} · <span className="capitalize">{creator.platform}</span>{creator.city && ` · ${creator.city}`}</p>
            {creator.bio && <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-zinc-300">{creator.bio}</p>}
            <ul className="mt-4 flex flex-wrap gap-2">
              {niches.map((n) => <li key={n} className="rounded-full border border-zinc-700 px-3 py-1 text-xs capitalize text-zinc-300">{n}</li>)}
            </ul>
          </div>
        </div>
        <dl className="grid grid-cols-2 border-t border-zinc-800 sm:grid-cols-4 sm:divide-x sm:divide-zinc-800">
          {[
            { label: "Followers", node: <Count value={creator.followers} /> },
            { label: "Engagement rate", node: <><Count value={creator.engagementRate} kind="pct2" />%</> },
            { label: "Avg likes", node: <Count value={creator.avgLikes} kind="compact" /> },
            { label: "Avg comments", node: <Count value={creator.avgComments} /> },
          ].map((st) => (
            <div key={st.label} className="border-b border-zinc-800 p-5 sm:border-b-0 sm:px-8 sm:py-6">
              <dt className="label-mono !text-zinc-400">{st.label}</dt>
              <dd className="mt-2 font-display text-3xl tnum sm:text-4xl">{st.node}</dd>
            </div>
          ))}
        </dl>
      </header>

      <section aria-label="Key figures">
        <dl className="grid grid-cols-1 divide-y divide-zinc-200 border-y border-zinc-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="py-5 sm:pr-8"><dt className="label-mono">Price range</dt><dd className="mt-2 font-mono text-xl font-medium tnum">{creator.priceMax === 0 ? "On request" : `${fmtRupees(creator.priceMin)} – ${fmtRupees(creator.priceMax)}`}</dd></div>
          <div className="py-5 sm:px-8"><dt className="label-mono">City</dt><dd className="mt-2 font-mono text-xl font-medium">{creator.city || "-"}</dd></div>
          <div className="py-5 sm:pl-8"><dt className="label-mono">12-month follower change</dt><dd className={`mt-2 font-mono text-xl font-medium tnum ${growth !== null && growth > 0 ? "text-lens-600" : ""}`}>{growth === null ? "-" : `${growth >= 0 ? "+" : ""}${growth.toFixed(1)}%`}</dd></div>
        </dl>
      </section>

      <Reveal as="section">
        <h2 className="label-mono mb-4 !text-zinc-900">Follower growth, last 12 months</h2>
        <div className="rounded-card border border-zinc-200 bg-white p-4 transition-colors hover:border-zinc-400"><GrowthChart data={snaps} /></div>
        {creator.dataOrigin === "synthetic" && <p className="label-mono mt-2">Synthetic series generated for the demo, not measured from a real account.</p>}
      </Reveal>

      <Reveal as="section">
        <div className="relative isolate grid gap-6 overflow-hidden rounded-hero bg-zinc-950 p-7 text-white sm:grid-cols-[1fr_auto] sm:items-center sm:p-10">
          <div aria-hidden className="dot-grid absolute inset-0 -z-10 [mask-image:linear-gradient(to_right,black,transparent_70%)]" />
          <div>
            <p className="label-mono mb-3 !text-lens-400">Behind the demo workspace</p>
            <h2 className="font-display text-3xl leading-[1.05] sm:text-4xl">Audience split, contact details and fit score</h2>
            <p className="mt-3 max-w-xl text-zinc-400">Open the workspace to shortlist this creator, score fit against a brief and start a campaign.</p>
          </div>
          <ButtonLink href={`/login?next=${encodeURIComponent(`/app/creators/${creator.id}`)}`} variant="coral" size="lg" className="group">Open in workspace<ArrowRight className="nudge size-4" aria-hidden /></ButtonLink>
        </div>
      </Reveal>
    </div>
  );
}
