import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CtaBand, PageHero, Section } from "@/components/marketing/bits";
import { CostVisual, EngagementVisual, ReachVisual } from "@/components/marketing/tool-visuals";
import { Reveal } from "@/components/motion";

export const metadata: Metadata = {
  title: "Free influencer marketing tools",
  description: "Free calculators for influencer campaigns in India: reach and impressions, engagement rate, and campaign cost.",
  alternates: { canonical: "/tools" },
};

const tools = [
  { n: "01", name: "Reach calculator", href: "/tools/reach-calculator", body: "Estimate unique reach, impressions, engagements, CPM and CPE for a Reel, post, Story or YouTube video.", Visual: ReachVisual },
  { n: "02", name: "Engagement rate calculator", href: "/tools/engagement-calculator", body: "Turn average likes, comments and shares into an engagement rate and compare it with creators of the same size.", Visual: EngagementVisual },
  { n: "03", name: "Cost estimator", href: "/tools/cost-estimator", body: "Size a campaign budget in rupees by platform, creator tier, number of creators and posts.", Visual: CostVisual },
];

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Free tools" title="Calculators for creator campaigns" body="Rough planning numbers for Indian brands and agencies. They run in your browser, and every assumption is shown." />
      <Section className="bg-zinc-50 py-12 sm:py-16">
        <ul className="grid gap-4 md:grid-cols-3">
          {tools.map((t, i) => (
            <Reveal as="li" key={t.href} delay={i * 100} className="h-full">
              <Link href={t.href} className="lift group flex h-full flex-col rounded-card border border-zinc-200 bg-white p-6 hover:border-zinc-900">
                <div className="mb-8 h-[7.5rem] rounded-control border border-zinc-200 bg-zinc-50 p-4" aria-hidden><t.Visual /></div>
                <p className="font-mono text-xs text-zinc-400">{t.n}</p>
                <h2 className="font-display mt-2 text-[1.75rem] leading-[1.05]">{t.name}</h2>
                <p className="mt-3 flex-1 text-[15px] leading-relaxed text-zinc-600">{t.body}</p>
                <span className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-zinc-950">Open calculator<ArrowUpRight className="nudge size-4" aria-hidden /></span>
              </Link>
            </Reveal>
          ))}
        </ul>
        <p className="label-mono mt-6">Visuals are illustrative. The calculators show their own assumptions.</p>
      </Section>
      <CtaBand />
    </>
  );
}
